"use client";

import Link from "next/link";
import Identity from "./Identity";
import { useContext } from "react";
import { AppContext } from "@/state/AppContext";

const Header: React.FC = () => {
    const context = useContext(AppContext);
    const userRole = context?.userRole;

    const navLinks = [
        // Public links
        { 
            path: '/',
            text: 'Tournaments',
            roles: ['User', 'Admin']
        },
        // Admin links
        { 
            path: '/poker/admin/tournaments',
            text: 'Manage Tournaments',
            roles: ['Admin']
        },
        { 
            path: '/poker/admin/locations',
            text: 'Locations',
            roles: ['Admin']
        },
        { 
            path: '/poker/admin/placements',
            text: 'Placements',
            roles: ['Admin']
        },
        { 
            path: '/poker/admin/prizes',
            text: 'Prizes',
            roles: ['Admin']
        },
        { 
            path: '/poker/admin/tables',
            text: 'Tables',
            roles: ['Admin']
        },
        { 
            path: '/poker/admin/tournamenttypes',
            text: 'Tournament Types',
            roles: ['Admin']
        },
        { 
            path: '/poker/admin/userintournaments',
            text: 'Players',
            roles: ['Admin']
        },
        // User links
        { 
            path: '/poker/mytournaments',
            text: 'My Tournaments',
            roles: ['User', 'Admin']
        },
        { 
            path: '/poker/statistics',
            text: 'Statistics',
            roles: ['User', 'Admin']
        }
    ];

    // Group links by role for dropdown menu
    const adminLinks = navLinks.filter(link => link.roles.includes('Admin') && link.path.includes('/admin'));
    const userLinks = navLinks.filter(link => link.roles.includes(userRole || '') && !link.path.includes('/admin'));

    return (
        <header>
            <nav className="navbar navbar-expand-sm navbar-toggleable-sm navbar-light bg-white border-bottom box-shadow mb-3">
                <div className="container">
                    <Link href="/" className="navbar-brand">PokerApp</Link>
                    <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target=".navbar-collapse">
                        <span className="navbar-toggler-icon"></span>
                    </button>
                    <div className="navbar-collapse collapse d-sm-inline-flex justify-content-between">
                        <ul className="navbar-nav flex-grow-1">
                            {/* User Links */}
                            {userLinks.map((link, index) => (
                                <li key={`user-${index}`} className="nav-item">
                                    <Link href={link.path} className="nav-link text-dark">
                                        {link.text}
                                    </Link>
                                </li>
                            ))}

                            {/* Admin Dropdown */}
                            {userRole === 'Admin' && adminLinks.length > 0 && (
                                <li className="nav-item dropdown">
                                    <a className="nav-link dropdown-toggle text-dark" href="#" role="button" data-bs-toggle="dropdown">
                                        Admin
                                    </a>
                                    <ul className="dropdown-menu">
                                        {adminLinks.map((link, index) => (
                                            <li key={`admin-${index}`}>
                                                <Link href={link.path} className="dropdown-item">
                                                    {link.text}
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </li>
                            )}
                        </ul>
                        <Identity />
                    </div>
                </div>
            </nav>
        </header>
    );
};

export default Header;