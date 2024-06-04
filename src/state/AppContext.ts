"use client";

import { IUserInfo } from "@/domain/identity/IUserInfo";
import { createContext } from "react";

export interface IUserContext {
    userInfo: IUserInfo | null;
    setUserInfo: (userInfo: IUserInfo | null) => void;
    userRole: string | null; // Add userRole
    setUserRole: (role: string | null) => void; // Add setUserRole
}

export const AppContext = createContext<IUserContext | null>(null);
