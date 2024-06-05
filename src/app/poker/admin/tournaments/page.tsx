"use client"

import { ITournament } from "@/domain/ITournament";
import TournamentService from "@/services/TournamentService";
import { AppContext } from "@/state/AppContext";
import { useContext, useEffect, useState } from "react";
import Link from 'next/link';


export default function Tournaments() {
    const [isLoading, setIsLoading] = useState(true);
    const [tournaments, setTournaments] = useState<ITournament[]>([]);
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
                const response = await TournamentService.getAll(storedJwt);
                if (response.data) {
                    setTournaments(response.data);
                } else {
                    console.error("Failed to load tables:", response.errors);
                    setError("Failed to load tables.");
                }
            } else {
                setError("No JWT found. Please log in.");
            }
        } catch (error) {
            console.error("Failed to load prizes:", error);
            setError("An unexpected error occurred while loading prizes.");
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
            const response = await TournamentService.delete(storedJwt, id);
            if (!response.errors) {
                setTournaments(tournaments.filter(tournament => tournament.id !== id));
            } else {
                console.error("Failed to delete tournament:", response.errors);
                setError("Failed to delete tournament.");
            }
        }
    };

    if (isLoading) return (<h1>Loading Prizes...</h1>);
    if (error) return (<h1>{error}</h1>);

    return (
        <>
            <h1>Tournaments</h1>

            <p>
                <a href="/poker/admin/tournaments/create">Create New</a>
            </p>
            <table className="table">
                <thead>
                    <tr>
                        <th>
                            Title
                        </th>
                        <th>
                            HostId
                        </th>
                        <th>
                            TournamentType
                        </th>
                        <th>
                            Location
                        </th>
                        <th>
                            Description
                        </th>
                        <th>
                            Date
                        </th>
                        <th>
                            LateReg
                        </th>
                        <th>
                            StartTime
                        </th>
                        <th>
                            EndTime
                        </th>
                        <th>
                            BuyIn
                        </th>
                        <th>
                            MaxPlayers
                        </th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    {tournaments.map( (item) =>
                        <tr key={item.id}>
                            <td>
                                {item.title}
                            </td>
                            <td>
                                {item.appUserId}
                            </td>
                            <td>
                                {item.tournamentType?.name}
                            </td>
                            <td>
                                {item.location?.address}
                            </td>
                            <td>
                                {item.description}
                            </td>
                            <td>
                                {item.date}
                            </td>
                            <td>
                                {item.lateReg}
                            </td>
                            <td>
                                {item.startTime}
                            </td>
                            <td>
                                {item.endTime}
                            </td>
                            <td>
                                {item.buyIn}
                            </td>
                            <td>
                                {item.maxPlayers}
                            </td>
                            <td>
                                <Link href={`/poker/admin/tournaments/details?page=${item.id}`}>Details</Link> | 
                                <Link href={`/poker/admin/tournaments/edit?page=${item.id}`}>Edit</Link> | 
                                <Link href={`/poker/admin/tournaments/delete?page=${item.id}`}>Delete</Link> | 
                            </td>
                        </tr>

                    )}
                </tbody>
            </table>
        </>
    );
}