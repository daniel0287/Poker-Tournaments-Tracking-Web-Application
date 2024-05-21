"use client"

import { AppContext } from "@/state/AppContext";
import Link from "next/link";
import { useContext } from "react";

export default function Identity() {
    const { userInfo, setUserInfo } = useContext(AppContext)!;

    const doLogout = () => {
        setUserInfo(null);

    }

    if (userInfo === null) {
        return (
            <ul className="navbar-nav">
                <li className="nav-item">
                    <Link href="/register" className="nav-link text-dark">Register</Link>
                </li>
                <li className="nav-item">
                    <Link href="/login" className="nav-link text-dark">Login</Link>
                </li>
            </ul>
        );
    };
    
    return (
        <ul className="navbar-nav">
            <li className="nav-item">
                <Link href="/" className="nav-link text-dark" title="Manage">Hello</Link>
            </li>
            <li className="nav-item">
                <Link onClick={(e) => doLogout(e)} href="/" className="nav-link text-dark" title="Manage">Logout</Link>
            </li>
        </ul>
    );
}
  