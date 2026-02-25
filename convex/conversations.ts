import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Gets or creates a 1-on-1 conversation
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

// Lists active conversations for the current user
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
                let otherUser = null;
                let unreadCount = 0;

                if (!convo.isGroup) {
                    const otherUserId = convo.participants.find((p) => p !== me._id);
                    if (otherUserId) {
                        otherUser = await ctx.db.get(otherUserId);
                        unreadCount = (await ctx.db
                            .query("messages")
                            .filter((q) =>
                                q.and(
                                    q.eq(q.field("conversationId"), convo._id),
                                    q.eq(q.field("senderId"), otherUserId),
                                    q.eq(q.field("isRead"), false),
                                    q.neq(q.field("isDeleted"), true)
                                )
                            )
                            .collect()).length;
                    }
                } else {
                    // For groups, unread count logic might be different if we tracked per-user read state,
                    // but for simplicity we'll just check if there are any unread messages for now
                    // or keep it 0 if not implemented per-user.
                    unreadCount = (await ctx.db
                        .query("messages")
                        .filter((q) =>
                            q.and(
                                q.eq(q.field("conversationId"), convo._id),
                                q.neq(q.field("senderId"), me._id),
                                q.eq(q.field("isRead"), false),
                                q.neq(q.field("isDeleted"), true)
                            )
                        )
                        .collect()).length;
                }

                let lastMessage = null;
                if (convo.lastMessageId) {
                    lastMessage = await ctx.db.get(convo.lastMessageId);
                }

                return {
                    id: convo._id,
                    participants: convo.participants,
                    updatedAt: convo.updatedAt,
                    isGroup: convo.isGroup ?? false,
                    groupName: convo.groupName,
                    memberCount: convo.participants.length,
                    otherUser: otherUser ? {
                        _id: otherUser._id,
                        name: otherUser.name,
                        pictureUrl: otherUser.pictureUrl,
                        isOnline: otherUser.isOnline,
                        lastSeen: otherUser.lastSeen,
                    } : null,
                    unreadCount,
                    lastMessageSnippet: lastMessage
                        ? lastMessage.isDeleted
                            ? "Message deleted"
                            : lastMessage.content
                        : convo.isGroup ? `${convo.participants.length} members` : null,
                    isLastMessageRead: lastMessage ? lastMessage.isRead : true,
                };
            })
        );

        return conversationsWithDetails.filter((c) => c !== null);
    },
});

// Creates a new group chat
export const createGroup = mutation({
    args: {
        name: v.string(),
        members: v.array(v.id("users")),
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) {
            throw new Error("Unauthenticated call");
        }

        const me = await ctx.db
            .query("users")
            .withIndex("by_token", (q) =>
                q.eq("tokenIdentifier", identity.tokenIdentifier)
            )
            .unique();

        if (!me) throw new Error("User not found");

        const participants = Array.from(new Set([...args.members, me._id]));

        const newConversationId = await ctx.db.insert("conversations", {
            participants,
            isGroup: true,
            groupName: args.name,
            updatedAt: Date.now(),
        });

        return newConversationId;
    },
});
