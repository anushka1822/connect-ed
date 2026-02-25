import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// Convex database schema definition
export default defineSchema({
    // Authenticated users with presence info
    users: defineTable({
        tokenIdentifier: v.string(), // Clerk auth ID
        name: v.string(),
        email: v.string(),
        pictureUrl: v.string(),
        isOnline: v.boolean(),
        lastSeen: v.number(), // Latency timestamp
    }).index("by_token", ["tokenIdentifier"]),

    // 1-on-1 and group chat records
    conversations: defineTable({
        participants: v.array(v.id("users")),
        lastMessageId: v.optional(v.id("messages")),
        isGroup: v.optional(v.boolean()),
        groupName: v.optional(v.string()),
        updatedAt: v.number(), // Sort order timestamp
    }),

    // Individual chat messages
    messages: defineTable({
        conversationId: v.id("conversations"),
        senderId: v.id("users"),
        content: v.string(),
        isRead: v.boolean(),
        isDeleted: v.optional(v.boolean()), // Soft delete flag
        reactions: v.optional(v.array(v.object({ emoji: v.string(), userIds: v.array(v.string()) }))),
        createdAt: v.number(),
    }),

    // Real-time typing status
    typing_indicators: defineTable({
        conversationId: v.id("conversations"),
        userId: v.id("users"),
        expiresAt: v.number(),
    }).index("by_conversation_user", ["conversationId", "userId"]),
});
