import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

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
