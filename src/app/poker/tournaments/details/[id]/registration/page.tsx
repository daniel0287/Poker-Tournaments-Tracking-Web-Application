// src/app/poker/tournaments/details/[id]/registration/page.tsx
"use client";

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import TournamentService from '@/services/TournamentService';
import { IUserInTournament } from '@/domain/IUserInTournament';
import { ITournament } from '@/domain/ITournament';

export default function TournamentRegistration() {
    const [players, setPlayers] = useState<IUserInTournament[]>([]);
    const [tournament, setTournament] = useState<ITournament | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const params = useParams();
    const tournamentId = params.id as string;

    useEffect(() => {
        const loadData = async () => {
            const jwt = localStorage.getItem('jwt');
            if (!jwt) return;

            try {
                const [playersResponse, tournamentResponse] = await Promise.all([
                    TournamentService.getUserInTournaments(tournamentId, jwt),
                    TournamentService.getById(jwt, tournamentId)
                ]);

                if (playersResponse.data) {
                    setPlayers(playersResponse.data);
                }
                if (tournamentResponse.data) {
                    setTournament(tournamentResponse.data);
                }
            } catch (error) {
                console.error('Error loading registration data:', error);
                setError('Failed to load registration data');
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [tournamentId]);

    if (loading) return <div className="loading-spinner">Loading...</div>;
    if (error) return <div className="alert alert-danger">{error}</div>;
    if (!tournament) return <div className="alert alert-warning">Tournament not found</div>;

    return (
        <div className="container">
            <h1>Tournament Registration</h1>
            <div className="card mb-4">
                <div className="card-header">
                    <h2>{tournament.title}</h2>
                </div>
                <div className="card-body">
                    <div className="row">
                        <div className="col-md-6">
                            <p><strong>Date:</strong> {new Date(tournament.date).toLocaleDateString()}</p>
                            <p><strong>Start Time:</strong> {new Date(tournament.startTime).toLocaleTimeString()}</p>
                            <p><strong>Late Registration Until:</strong> {new Date(tournament.lateReg).toLocaleTimeString()}</p>
                        </div>
                        <div className="col-md-6">
                            <p><strong>Players Registered:</strong> {tournament.registeredPlayers}/{tournament.maxPlayers}</p>
                            <p><strong>Buy-in:</strong> ${tournament.buyIn}</p>
                            <p><strong>Status:</strong> {tournament.status}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="registered-players">
                <h3>Registered Players</h3>
                <div className="table-responsive">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Player</th>
                                <th>Registration Time</th>
                                <th>Status</th>
                                {tournament.status === 'Running' && (
                                    <>
                                        <th>Table</th>
                                        <th>Position</th>
                                        <th>Chips</th>
                                    </>
                                )}
                            </tr>
                        </thead>
                        <tbody>
                            {players.map(player => (
                                <tr key={player.id}>
                                    <td>{`${player.appUser?.firstName} ${player.appUser?.lastName}`}</td>
                                    <td>{new Date(player.registeredAt).toLocaleString()}</td>
                                    <td>
                                        <span className={`badge bg-${player.isActive ? 'success' : 'danger'}`}>
                                            {player.isActive ? 'Active' : 'Eliminated'}
                                        </span>
                                    </td>
                                    {tournament.status === 'Running' && (
                                        <>
                                            <td>{player.table?.number || '-'}</td>
                                            <td>{player.tablePosition || '-'}</td>
                                            <td>{player.chipCount?.toLocaleString() || '-'}</td>
                                        </>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}