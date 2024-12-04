"use client"

import { AppContext } from "@/state/AppContext";
import Link from "next/link";
import { useContext } from "react";
import { useRouter } from 'next/navigation';

const Identity = () => {
    const context = useContext(AppContext);
    
    if (!context) {
        return null;
    }

    const { userInfo } = context;
    return userInfo ? <LoggedIn /> : <LoggedOut />;
};

const LoggedIn = () => {
    const context = useContext(AppContext);
    const router = useRouter();

    if (!context) {
        return null;
    }

    const { userInfo, setUserInfo, setUserRole } = context;

    const doLogout = async () => {
        try {
            // Clear all auth-related data
            setUserInfo(null);
            setUserRole(null);
            localStorage.clear(); // Or clear specific items if needed
            
            // Redirect to home page
            router.push('/');
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    return (
        <ul className="navbar-nav">
            <li className="nav-item">
                <span className="nav-link text-dark">
                    Hello, {userInfo?.firstName}
                </span>
            </li>
            <li className="nav-item">
                <button 
                    onClick={doLogout}
                    className="nav-link text-dark border-0 bg-transparent"
                >
                    Logout
                </button>
            </li>
        </ul>
    );
};

const LoggedOut = () => (
    <ul className="navbar-nav">
        <li className="nav-item">
            <Link href="/register" className="nav-link text-dark">Register</Link>
        </li>
        <li className="nav-item">
            <Link href="/login" className="nav-link text-dark">Login</Link>
        </li>
    </ul>
);

export default Identity;