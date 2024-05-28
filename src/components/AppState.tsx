"use client"

import { IUserInfo } from "@/domain/identity/IUserInfo";
import { AppContext } from "@/state/AppContext";
import { useState } from "react";

export default function AppState ({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {

    const [userInfo, setUserInfo] = useState<IUserInfo | null>(null)

    
    return (
        <AppContext.Provider value={{ userInfo, setUserInfo }}>
            { children }
        </AppContext.Provider>

    );
}