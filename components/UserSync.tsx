"use client";

import { useUser } from "@clerk/nextjs";
import { useConvexAuth, useMutation } from "convex/react";
import { useEffect } from "react";
import { api } from "@/convex/_generated/api";

export function UserSync() {
    const { user } = useUser();
    const { isAuthenticated } = useConvexAuth();
    const storeUser = useMutation(api.users.storeUser);
    const updateHeartbeat = useMutation(api.users.updateHeartbeat);

    useEffect(() => {
        if (isAuthenticated && user) {
            storeUser();

            // Start heartbeat
            const interval = setInterval(() => {
                updateHeartbeat();
            }, 30000);

            return () => clearInterval(interval);
        }
    }, [isAuthenticated, user, storeUser, updateHeartbeat]);

    return null;
}
