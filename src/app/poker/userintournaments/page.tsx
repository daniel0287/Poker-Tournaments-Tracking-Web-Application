"use client"

import { IUserInTournament } from "@/domain/IUserInTournament";
import UserInTournamentService from "@/services/UserInTournamentService";
import { AppContext } from "@/state/AppContext";
import { useContext, useEffect, useState } from "react";
import Link from 'next/link';

export default function UserInTournaments() {
    const [isLoading, setIsLoading] = useState(true);
    const [userInTournaments, setUserInTournaments] = useState<IUserInTournament[]>([]);
    const [error, setError] = useState<string | null>(null);
    const context = useContext(AppContext);

    if (!context) {
        throw new Error('AppContext must be used within an AppState provider');
    }

    const { userInfo } = context;

    const loadData = async () => {
        try {
            const storedJwt = localStorage.getItem('jwt');
            if (storedJwt) {
                const response = await UserInTournamentService.getAll(storedJwt);
                if (response.data) {
                    setUserInTournaments(response.data);
                } else {
                    console.error("Failed to load users in tournaments:", response.errors);
                    setError("Failed to load users in tournaments.");
                }
            } else {
                setError("No JWT found. Please log in.");
            }
        } catch (error) {
            console.error("Failed to load users in tournaments:", error);
            setError("An unexpected error occurred while loading users in tournaments.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (userInfo) {
            loadData();
        }
    }, [userInfo]);

    const handleDelete = async (id: string) => {
        const storedJwt = localStorage.getItem('jwt');
        if (storedJwt) {
            const response = await UserInTournamentService.delete(storedJwt, id);
            if (!response.errors) {
                setUserInTournaments(userInTournaments.filter(userInTournament => userInTournament.id !== id));
            } else {
                console.error("Failed to delete user in tournament:", response.errors);
                setError("Failed to delete user in tournament.");
            }
        }
    };

    if (isLoading) return (<h1>Loading Users in Tournaments...</h1>);
    if (error) return (<h1>{error}</h1>);

    return (
        <>
            <h1>Users in Tournaments</h1>

            <p>
                <a href="/poker/userintournaments/create">Create New</a>
            </p>
            <table className="table">
                <thead>
                    <tr>
                        <th>Tournament</th>
                        <th>User</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    {userInTournaments.map( (item) =>
                        <tr key={item.id}>
                            <td>{item.tournament?.title}</td>
                            <td>{item.appUserId}</td>
                            <td>
                                <Link href={`/poker/userintournaments/details?page=${item.id}`}>Details</Link> | 
                                <Link href={`/poker/userintournaments/edit?page=${item.id}`}>Edit</Link> | 
                                <Link href={`/poker/userintournaments/delete?page=${item.id}`}>Delete</Link> | 
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </>
    );
}
