"use client";

import { IPlacement } from "@/domain/IPlacement";
import PlacementService from "@/services/PlacementService";
import TournamentService from "@/services/TournamentService"; // Import the TournamentService
import { AppContext } from "@/state/AppContext";
import { useContext, useEffect, useState } from "react";
import Link from 'next/link';

interface ITournament {
    id: string;
    title: string;
}

export default function Placements() {
    const [isLoading, setIsLoading] = useState(true);
    const [placements, setPlacements] = useState<IPlacement[]>([]);
    const [tournaments, setTournaments] = useState<ITournament[]>([]); // State for tournaments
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
                const [placementResponse, tournamentResponse] = await Promise.all([
                    PlacementService.getAll(storedJwt),
                    TournamentService.getAll(storedJwt)
                ]);

                if (placementResponse.data && tournamentResponse.data) {
                    setPlacements(placementResponse.data);
                    setTournaments(tournamentResponse.data);
                } else {
                    console.error("Failed to load data:", placementResponse.errors, tournamentResponse.errors);
                    setError("Failed to load data.");
                }
            } else {
                setError("No JWT found. Please log in.");
            }
        } catch (error) {
            console.error("Failed to load data:", error);
            setError("An unexpected error occurred while loading data.");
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

    const getTournamentTitle = (tournamentId: string) => {
        const tournament = tournaments.find(t => t.id === tournamentId);
        return tournament ? tournament.title : "Unknown Tournament";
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
                            <td>{getTournamentTitle(item.tournamentId)}</td>
                            <td>
                                <Link href={`/poker/placements/admin/details?page=${item.id}`}>Details</Link> | 
                                <Link href={`/poker/placements/admin/edit?page=${item.id}`}>Edit</Link> | 
                                <Link href={`/poker/placements/admin/delete?page=${item.id}`}>Delete</Link> | 
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </>
    );
}
