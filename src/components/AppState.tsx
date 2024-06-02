"use client";

import { IUserInfo } from "@/domain/identity/IUserInfo";
import { AppContext } from "@/state/AppContext";
import { useState, useEffect } from "react";

export default function AppState({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const [userInfo, setUserInfo] = useState<IUserInfo | null>(null);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            // Try to get user info from local storage on initial load
            const storedUserInfo = localStorage.getItem('userInfo');
            if (storedUserInfo) {
                setUserInfo(JSON.parse(storedUserInfo));
            }
        }
    }, []);

    useEffect(() => {
        // Update local storage whenever userInfo changes
        if (typeof window !== 'undefined') {
            if (userInfo) {
                localStorage.setItem('userInfo', JSON.stringify(userInfo));
            } else {
                localStorage.removeItem('userInfo');
            }
        }
    }, [userInfo]);

    return (
        <AppContext.Provider value={{ userInfo, setUserInfo }}>
            {children}
        </AppContext.Provider>
    );
}
