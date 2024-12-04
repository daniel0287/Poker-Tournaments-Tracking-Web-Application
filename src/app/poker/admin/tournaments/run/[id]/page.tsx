"use client";

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { ITournament, TournamentStatus } from '@/domain/ITournament';
import { IBlindLevel } from '@/domain/IBlindLevel';
import { ITable } from '@/domain/ITable';
import { IUserInTournament } from '@/domain/IUserInTournament';
import TournamentService from '@/services/TournamentService';
import { BlindLevelService } from '@/services/BlindLevelService';
import TableService from '@/services/TableService';
import UserInTournamentService from '@/services/UserInTournamentService';
import Link from 'next/link';

import TournamentTimer from './components/TournamentTimer';
import BlindLevelDisplay from './components/BlindLevelDisplay';
import TablesList from './components/TableList';
import PlayersList from './components/PlayersList';

export default function TournamentDashboard() {
    const params = useParams();
    const tournamentId = params.id as string;

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [tournament, setTournament] = useState<ITournament | null>(null);
    const [currentLevel, setCurrentLevel] = useState<IBlindLevel | null>(null);
    const [tables, setTables] = useState<ITable[]>([]);
    const [players, setPlayers] = useState<IUserInTournament[]>([]);
    const [selectedTable, setSelectedTable] = useState<string | null>(null);

    useEffect(() => {
        loadTournamentData();
        // Set up polling for real-time updates
        const intervalId = setInterval(loadTournamentData, 30000); // Poll every 30 seconds
        return () => clearInterval(intervalId);
    }, [tournamentId]);

    const loadTournamentData = async () => {
        const jwt = localStorage.getItem('jwt');
        if (!jwt) return;

        try {
            const [
                tournamentResponse,
                levelResponse,
                tablesResponse,
                playersResponse
            ] = await Promise.all([
                TournamentService.getById(jwt, tournamentId),
                BlindLevelService.getCurrentLevel(jwt, tournamentId),
                TableService.getAll(jwt),
                UserInTournamentService.getAll(jwt)
            ]);

            if (tournamentResponse.data) {
                setTournament(tournamentResponse.data);
            }
            if (levelResponse.data) {
                setCurrentLevel(levelResponse.data);
            }
            if (tablesResponse.data) {
                const tournamentTables = tablesResponse.data.filter(
                    t => t.tournamentId === tournamentId
                );
                setTables(tournamentTables);
            }
            if (playersResponse.data) {
                const tournamentPlayers = playersResponse.data.filter(
                    p => p.tournamentId === tournamentId && p.isActive
                );
                setPlayers(tournamentPlayers);
            }
        } catch (error) {
            console.error('Error loading tournament data:', error);
            setError('Failed to load tournament data');
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (newStatus: TournamentStatus) => {
        if (!tournament) return;
        
        const jwt = localStorage.getItem('jwt');
        if (!jwt) return;

        try {
            const updatedTournament = {
                ...tournament,
                status: newStatus
            };

            const response = await TournamentService.update(jwt, tournamentId, updatedTournament);
            if (response.data) {
                setTournament(response.data);
            }
        } catch (error) {
            console.error('Error updating tournament status:', error);
            setError('Failed to update tournament status');
        }
    };

    const handlePlayerElimination = async (playerId: string) => {
        const jwt = localStorage.getItem('jwt');
        if (!jwt) return;

        try {
            const player = players.find(p => p.id === playerId);
            if (!player) return;

            const updatedPlayer = {
                ...player,
                isActive: false,
                eliminatedAt: new Date(),
                finalPosition: players.filter(p => p.isActive).length
            };

            const response = await UserInTournamentService.update(jwt, playerId, updatedPlayer);
            if (response.data) {
                await loadTournamentData(); // Reload all data
            }
        } catch (error) {
            console.error('Error eliminating player:', error);
            setError('Failed to eliminate player');
        }
    };

    if (loading) return (
        <div className="d-flex justify-content-center p-5">
            <div className="spinner-border" role="status">
                <span className="visually-hidden">Loading...</span>
            </div>
        </div>
    );

    if (!tournament) return (
        <div className="alert alert-danger">Tournament not found</div>
    );

    return (
        <div className="container-fluid">
            <div className="row mb-4">
                <div className="col-12">
                    <div className="d-flex justify-content-between align-items-center">
                        <h1>{tournament.title}</h1>
                        <div className="d-flex gap-2">
                            {tournament.status === TournamentStatus.RegistrationOpen && (
                                <button 
                                    className="btn btn-primary"
                                    onClick={() => handleStatusChange(TournamentStatus.Running)}
                                >
                                    Start Tournament
                                </button>
                            )}
                            {tournament.status === TournamentStatus.Running && (
                                <button 
                                    className="btn btn-warning"
                                    onClick={() => handleStatusChange(TournamentStatus.Break)}
                                >
                                    Start Break
                                </button>
                            )}
                            {tournament.status === TournamentStatus.Break && (
                                <button 
                                    className="btn btn-success"
                                    onClick={() => handleStatusChange(TournamentStatus.Running)}
                                >
                                    Resume Tournament
                                </button>
                            )}
                            <Link 
                                href="/poker/admin/tournaments"
                                className="btn btn-secondary"
                            >
                                Back to Tournaments
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {error && (
                <div className="alert alert-danger alert-dismissible fade show" role="alert">
                    {error}
                    <button 
                        type="button" 
                        className="btn-close" 
                        onClick={() => setError(null)}
                    />
                </div>
            )}

            <div className="row">
                {/* Tournament Status and Timer */}
                <div className="col-md-4 mb-4">
                    <div className="card">
                        <div className="card-header">
                            <h5 className="card-title mb-0">Tournament Status</h5>
                        </div>
                        <div className="card-body">
                            <div className="mb-3">
                                <strong>Status: </strong>
                                <span className={`badge bg-${getStatusColor(tournament.status)}`}>
                                    {tournament.status}
                                </span>
                            </div>
                            <div className="mb-3">
                                <strong>Players: </strong>
                                {players.filter(p => p.isActive).length} / {tournament.maxPlayers}
                            </div>
                            {currentLevel && (
                                <TournamentTimer 
                                    level={currentLevel}
                                    onLevelComplete={loadTournamentData}
                                    isPaused={tournament.status === TournamentStatus.Break}
                                />
                            )}
                        </div>
                    </div>
                </div>

                {/* Current Blind Level */}
                <div className="col-md-4 mb-4">
                    {currentLevel && (
                        <BlindLevelDisplay 
                            level={currentLevel}
                            onLevelChange={loadTournamentData}
                        />
                    )}
                </div>

                {/* Tournament Statistics */}
                <div className="col-md-4 mb-4">
                    <div className="card">
                        <div className="card-header">
                            <h5 className="card-title mb-0">Tournament Info</h5>
                        </div>
                        <div className="card-body">
                            <div className="mb-2">
                                <strong>Average Stack: </strong>
                                {calculateAverageStack(players).toLocaleString()}
                            </div>
                            <div className="mb-2">
                                <strong>Prize Pool: </strong>
                                ${tournament.prizePool.toLocaleString()}
                            </div>
                            <div className="mb-2">
                                <strong>Start Time: </strong>
                                {new Date(tournament.startTime).toLocaleString()}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="row">
                {/* Tables List */}
                <div className="col-md-6 mb-4">
                    <TablesList 
                        tables={tables}
                        players={players}
                        selectedTable={selectedTable}
                        onTableSelect={setSelectedTable}
                        onTableBalance={loadTournamentData}
                    />
                </div>

                {/* Players List */}
                <div className="col-md-6 mb-4">
                    <PlayersList 
                        players={players}
                        tables={tables}
                        selectedTable={selectedTable}
                        onPlayerEliminate={handlePlayerElimination}
                        onPlayerMove={loadTournamentData}
                    />
                </div>
            </div>
        </div>
    );
}

function getStatusColor(status: TournamentStatus): string {
    const colors = {
        [TournamentStatus.Draft]: 'secondary',
        [TournamentStatus.Scheduled]: 'info',
        [TournamentStatus.RegistrationOpen]: 'primary',
        [TournamentStatus.Running]: 'success',
        [TournamentStatus.Break]: 'warning',
        [TournamentStatus.FinalTable]: 'danger',
        [TournamentStatus.Completed]: 'dark',
        [TournamentStatus.Cancelled]: 'danger',
        [TournamentStatus.LatePeriod]: 'warning'
    };
    return colors[status] || 'secondary';
}

function calculateAverageStack(players: IUserInTournament[]): number {
    const activePlayers = players.filter(p => p.isActive);
    if (activePlayers.length === 0) return 0;
    
    const totalChips = activePlayers.reduce((sum, p) => sum + (p.chipCount || 0), 0);
    return Math.floor(totalChips / activePlayers.length);
}