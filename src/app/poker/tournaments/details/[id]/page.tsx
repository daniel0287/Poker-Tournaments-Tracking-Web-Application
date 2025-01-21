"use client";

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState, useContext } from 'react';
import { ITournament } from '@/domain/ITournament';
import TournamentService from '@/services/TournamentService';
import { AppContext } from "@/state/AppContext";
import Link from 'next/link';

export default function TournamentDetails() {
    const params = useParams();
    const tournamentId = params.id as string;
    const [tournament, setTournament] = useState<ITournament | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isRegistered, setIsRegistered] = useState(false);
    const router = useRouter();
    const context = useContext(AppContext);
    const userInfo = context?.userInfo;

    useEffect(() => {
        const loadTournamentData = async () => {
            if (!tournamentId || !userInfo) return;
            const jwt = localStorage.getItem('jwt');
            if (!jwt) return;

            try {
                const [tournamentResponse, registrationResponse] = await Promise.all([
                    TournamentService.getById(jwt, tournamentId),
                    TournamentService.isUserRegistered(tournamentId, userInfo.id, jwt)
                ]);

                console.log('Tournament Response:', tournamentResponse.data);
                console.log('Registration Response:', registrationResponse);

                if (tournamentResponse.data) {
                    setTournament(tournamentResponse.data);
                }
                if (registrationResponse.data !== undefined) {
                    console.log('Setting isRegistered to:', registrationResponse.data);
                    setIsRegistered(!!registrationResponse.data);
                }
            } catch (error) {
                console.error('Error loading tournament:', error);
                setError('Failed to load tournament details');
            } finally {
                setLoading(false);
            }
        };

        loadTournamentData();
    }, [tournamentId, userInfo]);

    const handleRegistration = async () => {
        if (!tournamentId || !userInfo) return;
        const jwt = localStorage.getItem('jwt');
        if (!jwt) return;

        try {
            const response = await TournamentService.registerUserToTournament(tournamentId, jwt);
            if (response.data) {
                setIsRegistered(true);
            }
        } catch (error) {
            console.error('Error registering:', error);
            setError('Failed to register for tournament');
        }
    };

    const handleUnregister = async () => {
        if (!tournamentId || !userInfo) return;
        const jwt = localStorage.getItem('jwt');
        if (!jwt) return;

        try {
            const response = await TournamentService.unregisterUserFromTournament(tournamentId, userInfo.id, jwt);
            if (response.data) {
                setIsRegistered(false);
            }
        } catch (error) {
            console.error('Error unregistering:', error);
            setError('Failed to unregister from tournament');
        }
    };

    if (loading) return <div className="loading-spinner">Loading...</div>;
    if (error) return <div className="error-message">{error}</div>;
    if (!tournament) return <div className="not-found">Tournament not found</div>;

    return (
        <div className="tournament-details container">
            <nav aria-label="breadcrumb">
                <ol className="breadcrumb">
                    <li className="breadcrumb-item"><Link href="/poker/tournaments">Tournaments</Link></li>
                    <li className="breadcrumb-item active">{tournament.title}</li>
                </ol>
            </nav>

            <div className="row">
                <div className="col-md-8">
                    <h1>{tournament.title}</h1>
                    <div className="status-badge mb-3">
                        <span className={`badge bg-${getTournamentStatusColor(tournament.status)}`}>
                            {tournament.status}
                        </span>
                    </div>

                    <div className="card mb-4">
                        <div className="card-header">
                            <h2>Tournament Information</h2>
                        </div>
                        <div className="card-body">
                            <div className="row">
                                <div className="col-md-6">
                                    <p><strong>Structure:</strong> {tournament.tournamentType?.name ?? 'N/A'}</p>
                                    <p><strong>Location:</strong> {tournament.location?.address ?? 'N/A'}</p>
                                    <p><strong>Date:</strong> {new Date(tournament.date).toLocaleDateString()}</p>
                                    <p><strong>Buy-in:</strong> ${tournament.buyIn}</p>
                                </div>
                                <div className="col-md-6">
                                    <p><strong>Players:</strong> {tournament.registeredPlayers}/{tournament.maxPlayers}</p>
                                    <p><strong>Prize Pool:</strong> ${calculatePrizePool(tournament)}</p>
                                    <p><strong>Starting Chips:</strong> {tournament.startingChips?.toLocaleString() ?? 'N/A'}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Registration Section */}
                    {tournament.status === 'RegistrationOpen' && context?.userRole !== 'Admin' && (
                        <div className="registration-section mb-4">
                            {isRegistered ? (
                                <button className="btn btn-danger" onClick={handleUnregister}>
                                    Unregister
                                </button>
                            ) : (
                                <button className="btn btn-success" onClick={handleRegistration}>
                                    Register Now
                                </button>
                            )}
                        </div>
                    )}

                    {/* Navigation Links */}
                    <div className="nav-links mb-4">
                        <Link href={`/poker/tournaments/details/${tournamentId}/results`} 
                              className="btn btn-secondary me-2">
                            View Results
                        </Link>
                        <Link href={`/poker/tournaments/details/${tournamentId}/registration`} 
                              className="btn btn-secondary">
                            Registration Details
                        </Link>

                        {context?.userRole === 'Admin' && (
                            <Link 
                                href={`/poker/tournaments/details/${tournamentId}/run`} 
                                className="btn btn-primary ms-2"
                            >
                                Run Tournament
                            </Link>
                        )}
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card">
                        <div className="card-header">
                            <h2>Schedule</h2>
                        </div>
                        <div className="card-body">
                            <p><strong>Start Time:</strong><br/>
                                {new Date(tournament.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                            <p><strong>Late Registration Until:</strong><br/>
                                {new Date(tournament.lateReg).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                            <p><strong>Estimated End:</strong><br/>
                                {new Date(tournament.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function getTournamentStatusColor(status: string): string {
    switch (status) {
        case 'RegistrationOpen': return 'success';
        case 'Running': return 'primary';
        case 'Completed': return 'secondary';
        case 'Cancelled': return 'danger';
        default: return 'info';
    }
}

function calculatePrizePool(tournament: ITournament): number {
    return tournament.buyIn * tournament.registeredPlayers;
}