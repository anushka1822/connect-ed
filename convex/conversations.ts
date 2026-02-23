import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const getOrCreateConversation = mutation({
    args: { otherUserId: v.id("users") },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) {
            throw new Error("Unauthenticated call");
        }

        const { otherUserId } = args;

        const me = await ctx.db
            .query("users")
            .withIndex("by_token", (q) =>
                q.eq("tokenIdentifier", identity.tokenIdentifier)
            )
            .unique();

        if (!me) throw new Error("User not found");

        if (me._id === otherUserId) {
            throw new Error("Cannot chat with yourself");
        }

        // Check if conversation already exists (this can be optimized but works for 1-1)
        const existingConversations = await ctx.db
            .query("conversations")
            .filter((q) => q.eq(q.field("participants"), [me._id, otherUserId]))
            .collect();

        if (existingConversations.length > 0) {
            return existingConversations[0]._id;
        }

        const existingConversationsReversed = await ctx.db
            .query("conversations")
            .filter((q) => q.eq(q.field("participants"), [otherUserId, me._id]))
            .collect();

        if (existingConversationsReversed.length > 0) {
            return existingConversationsReversed[0]._id;
        }

        // If none exists, create one
        const newConversationId = await ctx.db.insert("conversations", {
            participants: [me._id, otherUserId],
            updatedAt: Date.now(),
        });

        return newConversationId;
    },
});

export const getMyConversations = query({
    args: {},
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) return [];

        const me = await ctx.db
            .query("users")
            .withIndex("by_token", (q) =>
                q.eq("tokenIdentifier", identity.tokenIdentifier)
            )
            .unique();

        if (!me) return [];

        const conversations = await ctx.db.query("conversations").collect();

        // Filter to only those where I am a participant
        const myConvos = conversations.filter((c) => c.participants.includes(me._id));

        // Sort by updatedAt descending
        myConvos.sort((a, b) => b.updatedAt - a.updatedAt);

        // Fetch the other user's info and last message snippet for each
        const conversationsWithDetails = await Promise.all(
            myConvos.map(async (convo) => {
                const otherUserId = convo.participants.find((p) => p !== me._id);
                if (!otherUserId) return null;

                const otherUser = await ctx.db.get(otherUserId);
                if (!otherUser) return null;

                let lastMessage = null;
                if (convo.lastMessageId) {
                    lastMessage = await ctx.db.get(convo.lastMessageId);
                }

                return {
                    id: convo._id,
                    participants: convo.participants,
                    updatedAt: convo.updatedAt,
                    otherUser: {
                        _id: otherUser._id,
                        name: otherUser.name,
                        pictureUrl: otherUser.pictureUrl,
                        isOnline: otherUser.isOnline,
                        lastSeen: otherUser.lastSeen,
                    },
                    unreadCount: (await ctx.db
                        .query("messages")
                        .filter((q) =>
                            q.and(
                                q.eq(q.field("conversationId"), convo._id),
                                q.eq(q.field("senderId"), otherUserId),
                                q.eq(q.field("isRead"), false)
                            )
                        )
                        .collect()).length,
                    lastMessageSnippet: lastMessage ? lastMessage.content : null,
                    isLastMessageRead: lastMessage ? lastMessage.isRead : true,
                };
            })
        );

        return conversationsWithDetails.filter((c) => c !== null);
    },
});
