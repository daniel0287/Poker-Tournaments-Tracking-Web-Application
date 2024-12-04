"use client";

import { IUserInfo } from "@/domain/identity/IUserInfo";
import { AppContext } from "@/state/AppContext";
import { useState, useEffect } from "react";

const STORAGE_KEYS = {
    USER_INFO: 'userInfo',
    USER_ROLE: 'userRole',
    JWT: 'jwtResponse'
} as const;

export default function AppState({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const [userInfo, setUserInfo] = useState<IUserInfo | null>(null);
    const [userRole, setUserRole] = useState<string | null>(null);

    // Combine local storage initialization
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const initializeFromStorage = () => {
                try {
                    const storedUserInfo = localStorage.getItem(STORAGE_KEYS.USER_INFO);
                    const storedUserRole = localStorage.getItem(STORAGE_KEYS.USER_ROLE);
                    
                    if (storedUserInfo) {
                        setUserInfo(JSON.parse(storedUserInfo));
                    }
                    if (storedUserRole) {
                        setUserRole(storedUserRole);
                    }
                } catch (error) {
                    console.error('Error loading from localStorage:', error);
                    // Clear potentially corrupted data
                    localStorage.removeItem(STORAGE_KEYS.USER_INFO);
                    localStorage.removeItem(STORAGE_KEYS.USER_ROLE);
                }
            };

            initializeFromStorage();
        }
    }, []);

    // Combine local storage updates
    useEffect(() => {
        if (typeof window !== 'undefined') {
            if (userInfo) {
                localStorage.setItem(STORAGE_KEYS.USER_INFO, JSON.stringify(userInfo));
            } else {
                localStorage.removeItem(STORAGE_KEYS.USER_INFO);
                localStorage.removeItem(STORAGE_KEYS.JWT);
            }

            if (userRole) {
                localStorage.setItem(STORAGE_KEYS.USER_ROLE, userRole);
            } else {
                localStorage.removeItem(STORAGE_KEYS.USER_ROLE);
            }
        }
    }, [userInfo, userRole]);

    return (
        <AppContext.Provider value={{ userInfo, setUserInfo, userRole, setUserRole }}>
            {children}
        </AppContext.Provider>
    );
}