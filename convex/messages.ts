import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Sends a message and updates conversation meta
export const sendMessage = mutation({
    args: {
        conversationId: v.id("conversations"),
        content: v.string(),
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Unauthenticated call");

        const me = await ctx.db
            .query("users")
            .withIndex("by_token", (q) =>
                q.eq("tokenIdentifier", identity.tokenIdentifier)
            )
            .unique();

        if (!me) throw new Error("User not found");

        const { conversationId, content } = args;

        const messageId = await ctx.db.insert("messages", {
            conversationId,
            senderId: me._id,
            content,
            isRead: false,
            createdAt: Date.now(),
        });

        await ctx.db.patch(conversationId, {
            lastMessageId: messageId,
            updatedAt: Date.now(),
        });

        return messageId;
    },
});

// Fetches history for a conversation
export const getMessages = query({
    args: { conversationId: v.id("conversations") },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) return [];

        const { conversationId } = args;

        const messages = await ctx.db
            .query("messages")
            .filter((q) => q.eq(q.field("conversationId"), conversationId))
            .collect();

        // Sort by createdAt ascending (oldest first)
        return messages.sort((a, b) => a.createdAt - b.createdAt);
    },
});
// Marks incoming messages as read
export const markMessagesAsRead = mutation({
    args: { conversationId: v.id("conversations") },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Unauthenticated call");

        const me = await ctx.db
            .query("users")
            .withIndex("by_token", (q) =>
                q.eq("tokenIdentifier", identity.tokenIdentifier)
            )
            .unique();

        if (!me) throw new Error("User not found");

        const unreadMessages = await ctx.db
            .query("messages")
            .filter((q) =>
                q.and(
                    q.eq(q.field("conversationId"), args.conversationId),
                    q.neq(q.field("senderId"), me._id),
                    q.eq(q.field("isRead"), false)
                )
            )
            .collect();

        for (const msg of unreadMessages) {
            await ctx.db.patch(msg._id, { isRead: true });
        }
    },
});

// Soft-deletes a user's own message
export const deleteMessage = mutation({
    args: { messageId: v.id("messages") },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Unauthenticated call");

        const me = await ctx.db
            .query("users")
            .withIndex("by_token", (q) =>
                q.eq("tokenIdentifier", identity.tokenIdentifier)
            )
            .unique();

        if (!me) throw new Error("User not found");

        const message = await ctx.db.get(args.messageId);
        if (!message) throw new Error("Message not found");

        if (message.senderId !== me._id) {
            throw new Error("Unauthorized: You can only delete your own messages");
        }

        await ctx.db.patch(args.messageId, { isDeleted: true });
    },
});

// Toggles an emoji reaction on a message
export const toggleReaction = mutation({
    args: { messageId: v.id("messages"), emoji: v.string() },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Unauthenticated call");

        const me = await ctx.db
            .query("users")
            .withIndex("by_token", (q) =>
                q.eq("tokenIdentifier", identity.tokenIdentifier)
            )
            .unique();

        if (!me) throw new Error("User not found");

        const message = await ctx.db.get(args.messageId);
        if (!message) throw new Error("Message not found");

        const reactions = message.reactions ?? [];
        const existingReactionIndex = reactions.findIndex((r) => r.emoji === args.emoji);

        if (existingReactionIndex !== -1) {
            const existingReaction = reactions[existingReactionIndex];
            const userIndex = existingReaction.userIds.indexOf(me._id);

            if (userIndex !== -1) {
                // Remove the user's reaction
                existingReaction.userIds.splice(userIndex, 1);
                if (existingReaction.userIds.length === 0) {
                    // Remove the emoji object entirely if no users left
                    reactions.splice(existingReactionIndex, 1);
                }
            } else {
                // Add the user's reaction
                existingReaction.userIds.push(me._id);
            }
        } else {
            // Add a new emoji reaction
            reactions.push({ emoji: args.emoji, userIds: [me._id] });
        }

        await ctx.db.patch(args.messageId, { reactions });
    },
});
