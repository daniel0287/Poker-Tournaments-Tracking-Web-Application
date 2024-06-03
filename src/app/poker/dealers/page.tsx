"use client"

import { IDealer } from "@/domain/IDealer";
import DealerService from "@/services/DealerService";
import { AppContext } from "@/state/AppContext";
import { useContext, useEffect, useState } from "react";
import Link from 'next/link';

export default function Dealers() {
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const context = useContext(AppContext);
    const [dealers, setDealers] = useState<IDealer[]>([]);

    if (!context) {
        throw new Error('AppContext must be used within an AppState provider');
    }

    const { userInfo } = context;

    const loadData = async () => {
        try {
            const storedJwt = localStorage.getItem('jwt');
            if (storedJwt) {
                const response = await DealerService.getAll(storedJwt);
                if (response.data) {
                    setDealers(response.data);
                } else {
                    console.error("Failed to load dealers:", response.errors);
                    setError("Failed to load dealers.");
                }
            } else {
                setError("No JWT found. Please log in.");
            }
        } catch (error) {
            console.error("Failed to load dealers:", error);
            setError("An unexpected error occurred while loading dealers.");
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
            const response = await DealerService.delete(storedJwt, id);
            if (!response.errors) {
                setDealers(dealers.filter(dealer => dealer.id !== id));
            } else {
                console.error("Failed to delete dealer:", response.errors);
                setError("Failed to delete dealer.");
            }
        }
    };

    if (isLoading) return (<h1>Loading Dealers...</h1>);
    if (error) return (<h1>{error}</h1>);

    return (
        <>
            <h1>Dealers</h1>

            <p>
                <Link href="/poker/dealers/create">Create New</Link>
            </p>
            <table className="table">
                <thead>
                    <tr>
                        <th>TournamentId</th>
                        <th>Username</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    {dealers.map((item) => (
                        <tr key={item.id}>
                            <td>{item.tournamentId}</td>
                            <td>{item.username}</td>
                            <td>
                                <Link href={`/poker/dealers/edit?page=${item.id}`}>Edit</Link> | 
                                <Link href={`/poker/dealers/details?page=${item.id}`}>Details</Link> | 
                                <Link href={`/poker/dealers/delete?page=${item.id}`}>Delete</Link> | 
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </>
    );
}
