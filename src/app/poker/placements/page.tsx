"use client";

import { IPlacement } from "@/domain/IPlacement";
import PlacementService from "@/services/PlacementService";
import { AppContext } from "@/state/AppContext";
import { useContext, useEffect, useState } from "react";
import Link from 'next/link';

export default function Placements() {
    const [isLoading, setIsLoading] = useState(true);
    const [placements, setPlacements] = useState<IPlacement[]>([]);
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
                const response = await PlacementService.getAll(storedJwt);
                if (response.data) {
                    setPlacements(response.data);
                    console.log('Fetched Placements:', response.data); // Add this line to debug
                } else {
                    console.error("Failed to load placements:", response.errors);
                    setError("Failed to load placements.");
                }
            } else {
                setError("No JWT found. Please log in.");
            }
        } catch (error) {
            console.error("Failed to load placements:", error);
            setError("An unexpected error occurred while loading placements.");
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
            const response = await PlacementService.delete(storedJwt, id);
            if (!response.errors) {
                setPlacements(placements.filter(placement => placement.id !== id));
            } else {
                console.error("Failed to delete placement:", response.errors);
                setError("Failed to delete placement.");
            }
        }
    };

    if (isLoading) return (<h1>Loading Placements...</h1>);
    if (error) return (<h1>{error}</h1>);

    return (
        <>
            <h1>Placements</h1>
            <p>
                <a href="/poker/placements/create">Create New</a>
            </p>
            <table className="table">
                <thead>
                    <tr>
                        <th>Placement</th>
                        <th>Tournament</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    {placements.map((item) => (
                        <tr key={item.id}>
                            <td>{item.number}</td>
                            <td>{item.tournamentId}</td>
                            <td>
                                <Link href={`/poker/placements/details?page=${item.id}`}>Details</Link> | 
                                <Link href={`/poker/placements/edit?page=${item.id}`}>Edit</Link> | 
                                <Link href={`/poker/placements/delete?page=${item.id}`}>Delete</Link> | 
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </>
    );
}
