"use client";

import { ITournament } from "@/domain/ITournament";
import TournamentService from "@/services/TournamentService"; // Use TournamentService
import { AppContext } from "@/state/AppContext";
import { useContext, useEffect, useState } from "react";
import Link from 'next/link';

export default function MainPage() {
    const [isLoading, setIsLoading] = useState(true);
    const [tournaments, setTournaments] = useState<ITournament[]>([]);
    const [filteredTournaments, setFilteredTournaments] = useState<ITournament[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [filter, setFilter] = useState({ title: '', location: '' });
    const [registeredTournaments, setRegisteredTournaments] = useState<string[]>([]);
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
                    setFilteredTournaments(response.data);
                    checkRegistrations(response.data);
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

    const checkRegistrations = async (tournaments: ITournament[]) => {
        try {
            const storedJwt = localStorage.getItem('jwt');
            if (storedJwt && userInfo) {
                const registrations: string[] = [];
                for (const tournament of tournaments)                {
                    const response = await TournamentService.isUserRegistered(tournament.id, userInfo.id, storedJwt);
                    if (response.data) {
                        registrations.push(tournament.id);
                    }
                }
                setRegisteredTournaments(registrations);
            }
        } catch (error) {
            console.error("Failed to check registrations:", error);
        }
    };

    useEffect(() => {
        if (userInfo) {
            loadData();
        }
    }, [userInfo]);

    useEffect(() => {
        setFilteredTournaments(
            tournaments.filter(tournament =>
                (filter.title ? tournament.title.toLowerCase().includes(filter.title.toLowerCase()) : true) &&
                (filter.location ? tournament.location?.address.toLowerCase().includes(filter.location.toLowerCase()) : true)
            )
        );
    }, [filter, tournaments]);

    const handleRegister = async (tournamentId: string) => {
        try {
            const storedJwt = localStorage.getItem('jwt');
            console.log(`Stored JWT: ${storedJwt}`);
            if (storedJwt) {
                const response = await TournamentService.registerUserToTournament(tournamentId, storedJwt);
                console.log('Register response:', response);
                if (response.data) {
                    alert('Successfully registered for the tournament!');
                    loadData(); // Reload data to update registered players count
                } else {
                    setError((response.errors ?? []).join(', '));
                }
            } else {
                setError("No JWT found. Please log in.");
            }
        } catch (error) {
            console.error("Error registering for tournament:", error);
            setError("An error occurred while registering for the tournament.");
        }
    };

    const handleUnregister = async (tournamentId: string) => {
        try {
            const storedJwt = localStorage.getItem('jwt');
            console.log(`Stored JWT: ${storedJwt}`);
            if (storedJwt && userInfo) {
                const response = await TournamentService.unregisterUserFromTournament(tournamentId, userInfo.id, storedJwt);
                console.log('Unregister response:', response);
                if (response.data) {
                    alert('Successfully unregistered from the tournament!');
                    loadData(); // Reload data to update registered players count
                } else {
                    setError((response.errors ?? []).join(', '));
                }
            } else {
                setError("No JWT found. Please log in.");
            }
        } catch (error) {
            console.error("Error unregistering from tournament:", error);
            setError("An error occurred while unregistering from the tournament.");
        }
    };

    if (isLoading) return (<h1>Loading Tournaments...</h1>);
    if (error) return (<h1>{error}</h1>);

    return (
        <div className="main-page">
            <h1>Tournaments</h1>

            <div>
                <label>
                    Title:
                    <input type="text" value={filter.title} onChange={e => setFilter({ ...filter, title: e.target.value })} />
                </label>
                <label>
                    Location:
                    <input type="text" value={filter.location} onChange={e => setFilter({ ...filter, location: e.target.value })} />
                </label>
            </div>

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
                        <th>Players</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {filteredTournaments.map((item) => (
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
                            <td>{item.registeredPlayers}/{item.maxPlayers}</td>
                            <td>
                                <Link href={`/poker/tournaments/details?page=${item.id}`}>Details</Link>
                                {registeredTournaments.includes(item.id) ? (
                                    <button onClick={() => handleUnregister(item.id)}>Unregister</button>
                                ) : (
                                    <button onClick={() => handleRegister(item.id)}>Register</button>
                                )}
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
