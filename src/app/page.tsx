"use client";

import { ITournament } from "@/domain/ITournament";
import TournamentService from "@/services/TournamentService";
import { AppContext } from "@/state/AppContext";
import { useContext, useEffect, useState } from "react";
import Link from 'next/link';
import axios from 'axios';

export default function MainPage() {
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
                    console.error("Failed to load tournaments:", response.errors);
                    setError("Failed to load tournaments.");
                }
            } else {
                setError("No JWT found. Please log in.");
            }
        } catch (error) {
            console.error("Failed to load tournaments:", error);
            setError("An unexpected error occurred while loading tournaments.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (userInfo) {
            loadData();
        }
    }, [userInfo]);

    const handleRegister = async (tournamentId: string) => {
        try {
            const storedJwt = localStorage.getItem('jwt');
            if (storedJwt) {
                await axios.post('/api/v1.0/UserInTournaments', { tournamentId }, {
                    headers: {
                        Authorization: `Bearer ${storedJwt}`
                    }
                });
                alert('Successfully registered for the tournament!');
            } else {
                setError("No JWT found. Please log in.");
            }
        } catch (error) {
            console.error("Error registering for tournament:", error);
            setError("An error occurred while registering for the tournament.");
        }
    };

    if (isLoading) return (<h1>Loading Tournaments...</h1>);
    if (error) return (<h1>{error}</h1>);

    return (
        <div className="main-page">
            <h1>Tournaments</h1>

            <table className="table">
                <thead>
                    <tr>
                        <th>Title</th>
                        <th>TournamentType</th>
                        <th>Location</th>
                        <th>Description</th>
                        <th>Date</th>
                        <th>LateReg</th>
                        <th>StartTime</th>
                        <th>EndTime</th>
                        <th>BuyIn</th>
                        <th>MaxPlayers</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {tournaments.map((item) => (
                        <tr key={item.id}>
                            <td>{item.title}</td>
                            <td>{item.tournamentType?.name}</td>
                            <td>{item.location?.address}</td>
                            <td>{item.description}</td>
                            <td>{item.date}</td>
                            <td>{item.lateReg}</td>
                            <td>{item.startTime}</td>
                            <td>{item.endTime}</td>
                            <td>{item.buyIn}</td>
                            <td>{item.maxPlayers}</td>
                            <td>
                                <Link href={`/poker/tournaments/details?page=${item.id}`}>Details</Link>
                                <button onClick={() => handleRegister(item.id)}>Register</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <style jsx>{`
                .main-page {
                    padding: 20px;
                }
                .table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-top: 20px;
                }
                .table th, .table td {
                    border: 1px solid #ddd;
                    padding: 8px;
                }
                .table th {
                    background-color: #f2f2f2;
                    text-align: left;
                }
                .table tr:nth-child(even) {
                    background-color: #f9f9f9;
                }
                .table tr:hover {
                    background-color: #ddd;
                }
                .table th {
                    padding-top: 12px;
                    padding-bottom: 12px;
                    background-color: #4CAF50;
                    color: white;
                }
            `}</style>
        </div>
    );
}
