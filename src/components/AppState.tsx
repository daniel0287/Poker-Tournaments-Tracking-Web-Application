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
    const [userRole, setUserRole] = useState<string | null>(null); // Add userRole state

    useEffect(() => {
        if (typeof window !== 'undefined') {
            // Try to get user info from local storage on initial load
            const storedUserInfo = localStorage.getItem('userInfo');
            const storedUserRole = localStorage.getItem('userRole'); // Get storedUserRole from local storage
            if (storedUserInfo) {
                setUserInfo(JSON.parse(storedUserInfo));
            }
            if (storedUserRole) {
                setUserRole(storedUserRole); // Set userRole from local storage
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

    useEffect(() => {
        // Update local storage whenever userRole changes
        if (typeof window !== 'undefined') {
            if (userRole) {
                localStorage.setItem('userRole', userRole);
            } else {
                localStorage.removeItem('userRole');
            }
        }
    }, [userRole]);

    return (
        <AppContext.Provider value={{ userInfo, setUserInfo, userRole, setUserRole }}>
            {children}
        </AppContext.Provider>
    );
}
