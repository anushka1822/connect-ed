"use client";

import { useUser } from "@clerk/nextjs";
import { useMutation } from "convex/react";
import { useEffect } from "react";
import { api } from "@/convex/_generated/api";

export function UserSync() {
    const { user } = useUser();
    const storeUser = useMutation(api.users.storeUser);

    useEffect(() => {
        if (user) {
            storeUser();
        }
    }, [user, storeUser]);

    return null;
}
