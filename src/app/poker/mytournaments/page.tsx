"use client";

import { useContext, useEffect, useState } from 'react';
import { AppContext } from '@/state/AppContext';
import { ITournament } from '@/domain/ITournament';
import TournamentService from '@/services/TournamentService';
import Link from 'next/link';

export default function MyTournaments() {
    const [tournaments, setTournaments] = useState<ITournament[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const context = useContext(AppContext);
    const userInfo = context?.userInfo;

    useEffect(() => {
        const loadMyTournaments = async () => {
            if (!userInfo) return;
            const jwt = localStorage.getItem('jwt');
            if (!jwt) return;

            try {
                const response = await TournamentService.getMyTournaments(jwt);
                if (response.data) {
                    setTournaments(response.data);
                }
                if (response.errors) {
                    setError(response.errors.join(', '));
                }
            } catch (error) {
                console.error('Error loading tournaments:', error);
                setError('Failed to load tournaments');
            } finally {
                setLoading(false);
            }
        };

        loadMyTournaments();
    }, [userInfo]);

    if (loading) return (
        <div className="d-flex justify-content-center">
            <div className="spinner-border" role="status">
                <span className="visually-hidden">Loading...</span>
            </div>
        </div>
    );

    return (
        <div className="container mt-4">
            <h1 className="mb-4">My Tournaments</h1>
            
            {error && (
                <div className="alert alert-danger">{error}</div>
            )}

            {tournaments.length === 0 ? (
                <div className="alert alert-info">
                    <p className="mb-0">You are not registered for any tournaments.</p>
                </div>
            ) : (
                <div className="table-responsive">
                    <table className="table table-hover">
                        <thead className="table-light">
                            <tr>
                                <th>Tournament</th>
                                <th>Type</th>
                                <th>Location</th>
                                <th>Date</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tournaments.map(tournament => (
                                <tr key={tournament.id}>
                                    <td>{tournament.title}</td>
                                    <td>{tournament.tournamentType?.name}</td>
                                    <td>{tournament.location?.address}</td>
                                    <td>{new Date(tournament.date).toLocaleDateString()}</td>
                                    <td>
                                        <span className={`badge bg-${getStatusColor(tournament.status)}`}>
                                            {tournament.status}
                                        </span>
                                    </td>
                                    <td>
                                        <Link 
                                            href={`/poker/tournaments/details/${tournament.id}`}
                                            className="btn btn-sm btn-primary"
                                        >
                                            View Details
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

function getStatusColor(status: string): string {
    switch (status) {
        case 'RegistrationOpen': return 'success';
        case 'Running': return 'primary';
        case 'Completed': return 'secondary';
        case 'Cancelled': return 'danger';
        default: return 'info';
    }
}