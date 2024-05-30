"use client"

import { AppContext } from "@/state/AppContext";
import Link from "next/link";
import { useContext } from "react";

const Identity = () => {
    const context = useContext(AppContext);

    if (!context) {
        // Handle case where context is not available
        return null;
    }

    const { userInfo } = context;

    return userInfo ? <LoggedIn /> : <LoggedOut />;
};

const LoggedIn = () => {
    const context = useContext(AppContext);

    if (!context) {
        // Handle case where context is not available
        return null;
    }

    const { userInfo, setUserInfo } = context;

    const doLogout = async () => {
        // Add any necessary cleanup or API calls here
        setUserInfo(null);
        localStorage.removeItem('jwtResponse'); // Ensure JWT is removed from local storage on logout
    };

    return (
        <ul className="navbar-nav">
            <li className="nav-item">
                <Link href="/" className="nav-link text-dark" title="Manage">Hello, {userInfo?.firstName}</Link>
            </li>
            <li className="nav-item">
                <Link href="/" className="nav-link text-dark" title="Logout" onClick={(e) => { e.preventDefault(); doLogout(); }}>Logout</Link>
            </li>
        </ul>
    );
};

const LoggedOut = () => {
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

export default Identity;
