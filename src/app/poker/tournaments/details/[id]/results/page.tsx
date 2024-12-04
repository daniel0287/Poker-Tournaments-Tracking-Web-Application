// src/app/poker/tournaments/details/[id]/results/page.tsx
"use client";

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import TournamentService from '@/services/TournamentService';
import { IUserInTournament } from '@/domain/IUserInTournament';
import { ITournament } from '@/domain/ITournament';

export default function TournamentResults() {
    const [results, setResults] = useState<IUserInTournament[]>([]);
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
                const [resultsResponse, tournamentResponse] = await Promise.all([
                    TournamentService.getUserInTournaments(tournamentId, jwt),
                    TournamentService.getById(jwt, tournamentId)
                ]);

                if (resultsResponse.data) {
                    // Sort by final position
                    const sortedResults = resultsResponse.data
                        .filter((r: IUserInTournament) => r.finalPosition)
                        .sort((a: IUserInTournament, b: IUserInTournament) => 
                            (a.finalPosition || 0) - (b.finalPosition || 0)
                        );
                    setResults(sortedResults);
                }
                if (tournamentResponse.data) {
                    setTournament(tournamentResponse.data);
                }
            } catch (error) {
                console.error('Error loading results:', error);
                setError('Failed to load tournament results');
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [tournamentId]);

    if (loading) return <div className="loading-spinner">Loading...</div>;
    if (error) return <div className="alert alert-danger">{error}</div>;
    if (!tournament) return <div className="alert alert-warning">Tournament not found</div>;
    if (tournament.status !== 'Completed') {
        return <div className="alert alert-info">Tournament is not completed yet. Results will be available once the tournament ends.</div>;
    }

    return (
        <div className="container">
            <h1>Tournament Results</h1>
            <div className="card mb-4">
                <div className="card-header">
                    <h2>{tournament.title}</h2>
                </div>
                <div className="card-body">
                    <div className="row">
                        <div className="col-md-6">
                            <p><strong>Date:</strong> {new Date(tournament.date).toLocaleDateString()}</p>
                            <p><strong>Players:</strong> {tournament.registeredPlayers}</p>
                            <p><strong>Prize Pool:</strong> ${tournament.prizePool}</p>
                        </div>
                        <div className="col-md-6">
                            <p><strong>Buy-in:</strong> ${tournament.buyIn}</p>
                            <p><strong>Location:</strong> {tournament.location?.address}</p>
                            <p><strong>Type:</strong> {tournament.tournamentType?.name}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="results-table">
                <h3>Final Results</h3>
                <div className="table-responsive">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Position</th>
                                <th>Player</th>
                                <th>Prize</th>
                                <th>Points</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {results.map(result => (
                                <tr key={result.id} className={result.finalPosition === 1 ? 'table-warning' : ''}>
                                    <td>{getOrdinal(result.finalPosition || 0)}</td>
                                    <td>{`${result.appUser?.firstName} ${result.appUser?.lastName}`}</td>
                                    <td>{result.prizeWon ? `$${result.prizeWon.toLocaleString()}` : '-'}</td>
                                    <td>{calculatePoints(result.finalPosition || 0, tournament.registeredPlayers)}</td>
                                    <td>
                                        <span className="badge bg-secondary">
                                            {getEliminationInfo(result)}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

function getOrdinal(n: number): string {
    const s = ['th', 'st', 'nd', 'rd'];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

function calculatePoints(position: number, totalPlayers: number): number {
    // Example points calculation - adjust as needed
    return Math.max(100 - (position - 1) * (100 / totalPlayers), 0);
}

function getEliminationInfo(result: IUserInTournament): string {
    if (result.eliminatedAt) {
        return `Eliminated at ${new Date(result.eliminatedAt).toLocaleTimeString()}`;
    }
    return 'Finished';
}