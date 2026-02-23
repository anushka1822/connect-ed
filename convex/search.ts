import { query } from "./_generated/server";
import { v } from "convex/values";

export const searchUsers = query({
    args: { searchTerm: v.string() },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) {
            return [];
        }

        const { searchTerm } = args;

        // Optional: Only search if there's a search term
        if (searchTerm === "") {
            return [];
        }

        // A simple query to scan for matches (could be optimized with search index)
        const users = await ctx.db
            .query("users")
            .filter((q) =>
                q.and(
                    q.neq(q.field("tokenIdentifier"), identity.tokenIdentifier),
                    // Basic substring match (case sensitive normally, might want lowercase)
                    // Convex filter expressions don't have built-in regex/case-insensitive includes easily yet without a full text search index.
                    // For simplicity in this demo, we can just fetch and filter in JS if the dataset is small,
                    // OR use a basic filter if it's an exact prefix. Let's do JS filtering for simple case-insensitive substring search.
                )
            )
            .collect();

        return users.filter((user) =>
            user.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
    },
});
