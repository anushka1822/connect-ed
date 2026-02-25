import { mutation, query } from "./_generated/server";

// Creates or updates user record on login
export const storeUser = mutation({
    args: {},
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) {
            throw new Error("Called storeUser without authentication present");
        }

        const user = await ctx.db
            .query("users")
            .withIndex("by_token", (q) =>
                q.eq("tokenIdentifier", identity.tokenIdentifier)
            )
            .unique();

        if (user !== null) {
            await ctx.db.patch(user._id, {
                name: identity.name ?? "Anonymous",
                pictureUrl: identity.pictureUrl ?? "",
            });
            return user._id;
        }

        return await ctx.db.insert("users", {
            tokenIdentifier: identity.tokenIdentifier,
            name: identity.name ?? "Anonymous",
            email: identity.email ?? "",
            pictureUrl: identity.pictureUrl ?? "",
            isOnline: true,
            lastSeen: Date.now(),
        });
    },
});
// Updates online status timestamp
export const updateHeartbeat = mutation({
    args: {},
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) return;

        const user = await ctx.db
            .query("users")
            .withIndex("by_token", (q) =>
                q.eq("tokenIdentifier", identity.tokenIdentifier)
            )
            .unique();

        if (user) {
            await ctx.db.patch(user._id, {
                lastSeen: Date.now(),
            });
        }
    },
});
// Gets current user data
export const getMe = query({
    args: {},
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) return null;

        return await ctx.db
            .query("users")
            .withIndex("by_token", (q) =>
                q.eq("tokenIdentifier", identity.tokenIdentifier)
            )
            .unique();
    },
});
