"use client";

import { useUser } from "@clerk/nextjs";
import { useConvexAuth, useMutation } from "convex/react";
import { useEffect } from "react";
import { api } from "@/convex/_generated/api";

export function UserSync() {
    const { user } = useUser();
    const { isAuthenticated } = useConvexAuth();
    const storeUser = useMutation(api.users.storeUser);

    useEffect(() => {
        if (isAuthenticated && user) {
            storeUser();
        }
    }, [isAuthenticated, user, storeUser]);

    return null;
}
