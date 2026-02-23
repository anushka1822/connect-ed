import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
    users: defineTable({
        tokenIdentifier: v.string(),
        name: v.string(),
        email: v.string(),
        pictureUrl: v.string(),
        isOnline: v.boolean(),
        lastSeen: v.number(),
    }).index("by_token", ["tokenIdentifier"]),

    conversations: defineTable({
        participants: v.array(v.id("users")),
        lastMessageId: v.optional(v.id("messages")),
        updatedAt: v.number(),
    }),

    messages: defineTable({
        conversationId: v.id("conversations"),
        senderId: v.id("users"),
        content: v.string(),
        isRead: v.boolean(),
        createdAt: v.number(),
    }),

    typing_indicators: defineTable({
        conversationId: v.id("conversations"),
        userId: v.id("users"),
        expiresAt: v.number(),
    }).index("by_conversation_user", ["conversationId", "userId"]),
});
