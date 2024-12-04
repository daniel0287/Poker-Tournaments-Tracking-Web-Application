"use client";

import { ITournament } from "@/domain/ITournament";
import TournamentService from "@/services/TournamentService";
import { AppContext } from "@/state/AppContext";
import { useContext, useEffect, useState } from "react";
import Link from 'next/link';

export default function MainPage() {
    const [isLoading, setIsLoading] = useState(true);
    const [tournaments, setTournaments] = useState<ITournament[]>([]);
    const [filteredTournaments, setFilteredTournaments] = useState<ITournament[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [registeredTournaments, setRegisteredTournaments] = useState<string[]>([]);
    const [filter, setFilter] = useState({
        title: '',
        location: '',
        status: 'all'
    });
    const [actionInProgress, setActionInProgress] = useState<string | null>(null);
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const context = useContext(AppContext);

    if (!context) {
        throw new Error('AppContext must be used within an AppState provider');
    }

    const { userInfo } = context;

    const loadData = async () => {
        try {
            const storedJwt = localStorage.getItem('jwt');
            if (storedJwt) {
                console.log('Loading tournaments data...');
                const response = await TournamentService.getAll(storedJwt);
                if (response.data) {
                    setTournaments(response.data);
                    setFilteredTournaments(response.data);
                    console.log('Tournaments loaded, checking registrations...');
                    await checkRegistrations(response.data);  // Make sure to await this
                } else {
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
                console.log('Checking registrations for tournaments:', tournaments.length);
                const registrations: string[] = [];

                for (const tournament of tournaments) {
                    console.log(`Checking registration for tournament: ${tournament.id}`);
                    const response = await TournamentService.isUserRegistered(tournament.id, userInfo.id, storedJwt);
                    console.log(`Registration response for ${tournament.id}:`, response);

                    if (response.data) {
                        registrations.push(tournament.id);
                    }
                }

                console.log('All registered tournaments:', registrations);
                setRegisteredTournaments(registrations);
            }
        } catch (error) {
            console.error("Failed to check registrations:", error);
        }
    };

    useEffect(() => {
        if (userInfo) {
            console.log('UserInfo changed, loading data...');
            loadData();
        }
    }, [userInfo]);

    useEffect(() => {
        setFilteredTournaments(
            tournaments.filter(tournament => {
                const titleMatch = tournament.title.toLowerCase().includes(filter.title.toLowerCase());
                const locationMatch = filter.location === '' || 
                    tournament.location?.address.toLowerCase().includes(filter.location.toLowerCase());
                const statusMatch = filter.status === 'all' || tournament.status === filter.status;
                
                return titleMatch && locationMatch && statusMatch;
            })
        );
    }, [filter, tournaments]);

    const handleRegister = async (tournamentId: string) => {
        try {
            setActionInProgress(tournamentId);
            const storedJwt = localStorage.getItem('jwt');
            if (storedJwt) {
                const response = await TournamentService.registerUserToTournament(tournamentId, storedJwt);
                if (response.data) {
                    // Immediately update registeredTournaments
                    setRegisteredTournaments(prev => [...prev, tournamentId]);
                    
                    // Update the tournaments list to reflect new player count
                    loadData();
                } else {
                    setError((response.errors ?? []).join(', '));
                }
            }
        } catch (error) {
            console.error("Error registering for tournament:", error);
            setError("An error occurred while registering for the tournament.");
        } finally {
            setActionInProgress(null);
        }
    };

    const handleUnregister = async (tournamentId: string) => {
        try {
            setActionLoading(tournamentId);
            const storedJwt = localStorage.getItem('jwt');
            if (storedJwt && userInfo) {
                console.log('Attempting to unregister from tournament:', tournamentId);
                const response = await TournamentService.unregisterUserFromTournament(tournamentId, userInfo.id, storedJwt);
                
                if (response.data) {
                    console.log('Unregistration successful');
                    // Immediately update UI
                    setRegisteredTournaments(prev => prev.filter(id => id !== tournamentId));
                    setTournaments(prev => prev.map(t => {
                        if (t.id === tournamentId) {
                            return {
                                ...t,
                                registeredPlayers: Math.max(0, t.registeredPlayers - 1)
                            };
                        }
                        return t;
                    }));
    
                    // Also update filtered tournaments
                    setFilteredTournaments(prev => prev.map(t => {
                        if (t.id === tournamentId) {
                            return {
                                ...t,
                                registeredPlayers: Math.max(0, t.registeredPlayers - 1)
                            };
                        }
                        return t;
                    }));
                } else {
                    console.error('Unregistration failed with errors:', response.errors);
                    setError(response.errors?.join(', ') || 'Failed to unregister from tournament');
                    return; // Exit early if there's an error
                }
            }
        } catch (error) {
            console.error("Error unregistering from tournament:", error);
            if (error instanceof Error) {
                setError(error.message);
            } else {
                setError("An unexpected error occurred while unregistering from the tournament.");
            }
        } finally {
            setActionLoading(null);
        }
    };

    const formatDate = (date: string | Date) => {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const formatTime = (date: string | Date) => {
        return new Date(date).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (isLoading) return (
        <div className="d-flex justify-content-center align-items-center h-100">
            <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
            </div>
        </div>
    );

    if (error) return (
        <div className="alert alert-danger" role="alert">
            {error}
        </div>
    );

    return (
        <div className="container">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h1>Tournaments</h1>
                {userInfo?.role === 'Admin' && (
                    <Link href="/poker/admin/tournaments/create" className="btn btn-primary">
                        Create New Tournament
                    </Link>
                )}
            </div>

            {/* Filters */}
            <div className="card mb-4">
                <div className="card-body">
                    <div className="row g-3">
                        <div className="col-md-4">
                            <label className="form-label">Title</label>
                            <input
                                type="text"
                                className="form-control"
                                value={filter.title}
                                onChange={e => setFilter({ ...filter, title: e.target.value })}
                                placeholder="Search by title..."
                            />
                        </div>
                        <div className="col-md-4">
                            <label className="form-label">Location</label>
                            <input
                                type="text"
                                className="form-control"
                                value={filter.location}
                                onChange={e => setFilter({ ...filter, location: e.target.value })}
                                placeholder="Search by location..."
                            />
                        </div>
                        <div className="col-md-4">
                            <label className="form-label">Status</label>
                            <select
                                className="form-select"
                                value={filter.status}
                                onChange={e => setFilter({ ...filter, status: e.target.value })}
                            >
                                <option value="all">All Statuses</option>
                                <option value="RegistrationOpen">Registration Open</option>
                                <option value="Running">Running</option>
                                <option value="Completed">Completed</option>
                                <option value="Cancelled">Cancelled</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tournaments Table */}
            <div className="table-responsive">
                <table className="table table-hover">
                    <thead className="table-light">
                        <tr>
                            <th>Title</th>
                            <th>Type</th>
                            <th>Location</th>
                            <th>Date</th>
                            <th>Time</th>
                            <th>Buy-in</th>
                            <th>Players</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredTournaments.map((tournament) => (
                            <tr key={tournament.id}>
                                <td>{tournament.title}</td>
                                <td>{tournament.tournamentType?.name}</td>
                                <td>{tournament.location?.address}</td>
                                <td>{formatDate(tournament.date)}</td>
                                <td>{formatTime(tournament.startTime)}</td>
                                <td>${tournament.buyIn}</td>
                                <td>
                                    {tournament.registeredPlayers}/{tournament.maxPlayers}
                                </td>
                                <td>
                                    <span className={`badge bg-${getStatusColor(tournament.status)}`}>
                                        {tournament.status}
                                    </span>
                                </td>
                                <td>
                                    <div className="btn-group">
                                        <Link 
                                            href={`/poker/tournaments/details/${tournament.id}`}
                                            className="btn btn-sm btn-primary"
                                        >
                                            Details
                                        </Link>
                                        {userInfo?.role === 'Admin' ? (
                                            <Link 
                                                href={`/poker/admin/tournaments/edit/${tournament.id}`}
                                                className="btn btn-sm btn-secondary"
                                            >
                                                Edit
                                            </Link>
                                        ) : (
                                            registeredTournaments.includes(tournament.id) ? (
                                                <button 
                                                    className="btn btn-sm btn-danger"
                                                    onClick={() => handleUnregister(tournament.id)}
                                                    disabled={actionLoading === tournament.id}
                                                >
                                                    {actionLoading === tournament.id ? 'Processing...' : 'Unregister'}
                                                </button>
                                            ) : (
                                                <button 
                                                    className="btn btn-sm btn-success"
                                                    onClick={() => handleRegister(tournament.id)}
                                                    disabled={actionLoading === tournament.id || tournament.registeredPlayers >= tournament.maxPlayers}
                                                >
                                                    {actionLoading === tournament.id ? 'Processing...' : 'Register'}
                                                </button>
                                            )
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {filteredTournaments.length === 0 && (
                <div className="alert alert-info">
                    No tournaments found matching your criteria.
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