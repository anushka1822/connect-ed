import { mutation, query, internalMutation } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";

// Starts typing indicator with auto-expiry
export const setTyping = mutation({
    args: { conversationId: v.id("conversations") },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Unauthenticated");

        const user = await ctx.db
            .query("users")
            .withIndex("by_token", (q) =>
                q.eq("tokenIdentifier", identity.tokenIdentifier)
            )
            .unique();

        if (!user) throw new Error("User not found");

        const existing = await ctx.db
            .query("typing_indicators")
            .withIndex("by_conversation_user", (q) =>
                q.eq("conversationId", args.conversationId).eq("userId", user._id)
            )
            .unique();

        if (existing) {
            await ctx.db.patch(existing._id, {
                expiresAt: Date.now() + 2500,
            });
        } else {
            await ctx.db.insert("typing_indicators", {
                conversationId: args.conversationId,
                userId: user._id,
                expiresAt: Date.now() + 2500,
            });
        }

        // Schedule removal
        await ctx.scheduler.runAfter(2500, internal.typing.removeTyping, {
            conversationId: args.conversationId,
            userId: user._id,
        });
    },
});

// Manually clears typing indicator
export const clearTyping = mutation({
    args: { conversationId: v.id("conversations") },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) return;

        const user = await ctx.db
            .query("users")
            .withIndex("by_token", (q) =>
                q.eq("tokenIdentifier", identity.tokenIdentifier)
            )
            .unique();

        if (!user) return;

        const existing = await ctx.db
            .query("typing_indicators")
            .withIndex("by_conversation_user", (q) =>
                q.eq("conversationId", args.conversationId).eq("userId", user._id)
            )
            .unique();

        if (existing) {
            await ctx.db.delete(existing._id);
        }
    },
});

// Internal: cleans up expired indicators
export const removeTyping = internalMutation({
    args: { conversationId: v.id("conversations"), userId: v.id("users") },
    handler: async (ctx, args) => {
        const existing = await ctx.db
            .query("typing_indicators")
            .withIndex("by_conversation_user", (q) =>
                q.eq("conversationId", args.conversationId).eq("userId", args.userId)
            )
            .unique();

        if (existing && existing.expiresAt <= Date.now()) {
            await ctx.db.delete(existing._id);
        }
    },
});

// Checks if a specific user is typing
export const getTypingStatus = query({
    args: { conversationId: v.id("conversations"), otherUserId: v.id("users") },
    handler: async (ctx, args) => {
        const indicator = await ctx.db
            .query("typing_indicators")
            .withIndex("by_conversation_user", (q) =>
                q.eq("conversationId", args.conversationId).eq("userId", args.otherUserId)
            )
            .unique();

        return !!indicator && indicator.expiresAt > Date.now();
    },
});
