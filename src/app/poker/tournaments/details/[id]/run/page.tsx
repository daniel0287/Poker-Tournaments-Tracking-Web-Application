"use client";

import { useParams } from 'next/navigation';
import { useEffect, useState, useContext, useMemo, useCallback } from 'react';
import { ITournament, TournamentStatus } from '@/domain/ITournament';
import { IBlindLevel } from '@/domain/IBlindLevel';
import TournamentService from '@/services/TournamentService';
import { TournamentHubService } from '@/services/TournamentHubService';
import { AppContext } from "@/state/AppContext";
import { BlindLevelService } from '@/services/BlindLevelService';
import { IPayoutStructure } from '@/domain/IPayoutStructure';
import PayoutStructureService from '@/services/PayoutStructureService';

export default function RunTournament() {
    const params = useParams();
    const tournamentId = params.id as string;
    const [tournament, setTournament] = useState<ITournament | null>(null);
    const [currentBlindLevel, setCurrentBlindLevel] = useState<IBlindLevel | null>(null);
    const [timer, setTimer] = useState<number>(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [payoutStructure, setPayoutStructure] = useState<IPayoutStructure[]>([]);
    const context = useContext(AppContext);

    const parseStatus = useCallback((rawStatus: number | TournamentStatus | undefined): TournamentStatus => {
        if (typeof rawStatus === 'number') {
            const enumKeys = Object.keys(TournamentStatus).filter(key => isNaN(Number(key)));
            return rawStatus >= 0 && rawStatus < enumKeys.length 
                ? TournamentStatus[enumKeys[rawStatus] as keyof typeof TournamentStatus] 
                : TournamentStatus.Draft;
        }
        return rawStatus ?? TournamentStatus.Draft;
    }, []);

    const status = useMemo(() => parseStatus(tournament?.status), [tournament?.status, parseStatus]);

    const calculateAverageStack = useCallback(() => {
        if (!tournament || tournament.playersInPlay === 0) return 0;
        return Math.floor((tournament.startingChips * tournament.registeredPlayers) / tournament.playersInPlay);
    }, [tournament?.playersInPlay, tournament?.registeredPlayers, tournament?.startingChips]);

    const calculatePayouts = useCallback(() => {
        if (!tournament || !payoutStructure.length) return [];
        
        return payoutStructure.map(payout => ({
            ...payout,
            amount: (tournament.prizePool * (payout.percentage / 100))
        }));
    }, [tournament?.prizePool, payoutStructure]);

    const handleNextLevel = async () => {
        try {
            setError(null);
            await TournamentHubService.advanceToNextLevel(tournamentId);
        } catch (error) {
            console.error('Error advancing to next level:', error);
            setError('Failed to advance to next level');
        }
    };
    
    
    const handlePauseResume = async () => {
        try {
            setError(null);
            const currentStatus = tournament?.status;
    
            // Optimistically update the UI
            setTournament(prev => prev ? {
                ...prev,
                status: currentStatus === TournamentStatus.Running ? 
                    TournamentStatus.Break : 
                    TournamentStatus.Running
            } : null);
    
            if (currentStatus === TournamentStatus.Running) {
                await TournamentHubService.pauseTournament(tournamentId);
            } else if (currentStatus === TournamentStatus.Break) {
                await TournamentHubService.resumeTournament(tournamentId);
            }
        } catch (error) {
            console.error('Error pausing/resuming tournament:', error);
            setError('Failed to pause/resume tournament');
            
            // Revert the optimistic update if there was an error
            if (tournament) {
                const response = await TournamentService.getById(localStorage.getItem('jwt') || '', tournamentId);
                if (response.data) {
                    setTournament(response.data);
                }
            }
        }
    };

    const handleStartTournament = async () => {
        // Validate connection status by trying to join tournament
        try {
            setError(null);
            setLoading(true);
    
            // Validate JWT
            const jwt = localStorage.getItem('jwt');
            if (!jwt) {
                setError('Authentication token not found');
                return;
            }
    
            // Initialize connection and join tournament group
            await TournamentHubService.initialize(jwt);
            await TournamentHubService.joinTournament(tournamentId);
    
            // Start tournament
            await TournamentHubService.startTournament(tournamentId);
    
            // Refresh tournament data
            const response = await TournamentService.getById(jwt, tournamentId);
            if (response.data) {
                setTournament(response.data);
                
                if (response.data.status === TournamentStatus.Running) {
                    const levelResponse = await BlindLevelService.getCurrentLevel(jwt, tournamentId);
                    if (levelResponse.data) {
                        setCurrentBlindLevel(levelResponse.data);
                        setTimer(levelResponse.data.duration * 60);
                    }
                }
            }
        } catch (error) {
            console.error('Error starting tournament:', error);
            setError(error instanceof Error ? error.message : 'Failed to start tournament');
        } finally {
            setLoading(false);
        }
    };
    
    const handleEndTournament = async () => {
        try {
            setError(null);
            await TournamentHubService.endTournament(tournamentId);
        } catch (error) {
            console.error('Error ending tournament:', error);
            setError('Failed to end tournament');
        }
    };

    // Load initial data
    useEffect(() => {
        const loadTournamentData = async () => {
            const jwt = localStorage.getItem('jwt');
            if (!jwt || !tournamentId) return;

            try {
                const response = await TournamentService.getById(jwt, tournamentId);
                if (response.data) {
                    setTournament(response.data);

                    if (response.data.status === TournamentStatus.Running) {
                        const levelResponse = await BlindLevelService.getCurrentLevel(jwt, tournamentId);
                        if (levelResponse.data) {
                            setCurrentBlindLevel(levelResponse.data);
                            setTimer(levelResponse.data.duration * 60);
                        }
                    }

                    console.log('Fetching payout structure...');
                    const payoutResponse = await PayoutStructureService.getTournamentPayouts(jwt, tournamentId);
                    console.log('Payout response:', payoutResponse);
                    if (payoutResponse.data) {
                        console.log('Setting payout structure:', payoutResponse.data);
                        setPayoutStructure(payoutResponse.data);
                    }
                }
            } catch (error) {
                console.error('Error loading tournament:', error);
                setError('Failed to load tournament data');
            } finally {
                setLoading(false);
            }
        };

        loadTournamentData();
    }, [tournamentId]);

    // SignalR connection
    useEffect(() => {
        let mounted = true;
        let initialized = false;

        const initializeConnection = async () => {
            const jwt = localStorage.getItem('jwt');
            if (!jwt || !tournamentId || !mounted) return;

            try {
                await TournamentHubService.initialize(jwt);
                
                if (!mounted) return;

                TournamentHubService.onTournamentUpdate((updatedTournament) => {
                    if (!mounted) return;
                    console.log('Received tournament update:', updatedTournament);
                    setTournament(prevTournament => ({
                        ...prevTournament,
                        ...updatedTournament
                    }));
                });

                TournamentHubService.onBlindLevelUpdate((data) => {
                    if (!mounted) return;
                    console.log('Received blind level update:', data);
                    setCurrentBlindLevel(data);
                    if (data.duration) {
                        setTimer(data.duration * 60);
                    }
                });

                await TournamentHubService.joinTournament(tournamentId);
                initialized = true;
            } catch (error) {
                console.error('Connection failed:', error);
                setError('Failed to establish real-time connection');
            }
        };

        initializeConnection();

        return () => {
            mounted = false;
            if (initialized) {
                TournamentHubService.disconnect();
            }
        };
    }, [tournamentId]);

    // Timer
    useEffect(() => {
        if (tournament?.status !== TournamentStatus.Running) return;

        const interval = setInterval(() => {
            setTimer(prev => {
                if (prev <= 0) return 0;
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [tournament?.status]);

    if (loading) return <div>Loading tournament data...</div>;
    if (!tournament) return <div>Tournament not found</div>;

    return (
        <div className="container mt-4">
            {error && (
                <div className="alert alert-danger" role="alert">
                    {error}
                </div>
            )}
            <div className="row">
                <div className="col-md-8">
                    <div className="card mb-4">
                        <div className="card-header">
                            <h2>Tournament Status</h2>
                        </div>
                        <div className="card-body">
                            <div className="row">
                                <div className="col-6">
                                    <h3>Current Level</h3>
                                    {currentBlindLevel && (
                                        <>
                                            <p>Small Blind: {currentBlindLevel.smallBlind}</p>
                                            <p>Big Blind: {currentBlindLevel.bigBlind}</p>
                                            {(currentBlindLevel.ante ?? 0) > 0 && (
                                                <p>Ante: {currentBlindLevel.ante}</p>
                                            )}
                                        </>
                                    )}
                                </div>
                                <div className="col-6">
                                    <h3>Timer</h3>
                                    <div className="display-4">
                                        {Math.floor(timer / 60)}:{(timer % 60).toString().padStart(2, '0')}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="card">
                        <div className="card-header">
                            <h2>Tournament Info</h2>
                        </div>
                        <div className="card-body">
                            <p>Players Remaining: {tournament.playersInPlay} / {tournament.registeredPlayers}</p>
                            <p>Average Stack: {calculateAverageStack()}</p>
                            <p>Prize Pool: ${tournament.prizePool}</p>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card">
                        <div className="card-header">
                            <h2>Payout Structure</h2>
                        </div>
                        <div className="card-body">
                            {payoutStructure.length > 0 ? (
                                <>
                                    <div className="table-responsive">
                                        <table className="table table-sm">
                                            <thead>
                                                <tr>
                                                    <th>Position</th>
                                                    <th>Percentage</th>
                                                    <th>Amount</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {calculatePayouts().map(payout => {
                                                    console.log('Rendering payout:', payout); // Debug log
                                                    return (
                                                        <tr key={payout.id}>
                                                            <td>{payout.position}</td>
                                                            <td>{payout.percentage.toFixed(1)}%</td>
                                                            <td>
                                                                ${((tournament?.prizePool || 0) * (payout.percentage / 100)).toFixed(2)}
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                    <div className="mt-3">
                                        <strong>Total Prize Pool: </strong>
                                        ${(tournament?.prizePool || 0).toFixed(2)}
                                    </div>
                                </>
                            ) : (
                                <div className="text-center">
                                    <p>No payout structure defined</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    {context?.userRole === 'Admin' && (
                        <div className="card">
                            <div className="card-header">
                                <h2>Admin Controls</h2>
                            </div>
                            <div className="card-body">
                                {(status === TournamentStatus.Draft  || status === TournamentStatus.RegistrationOpen) && (
                                    <button 
                                        className="btn btn-success mb-2 w-100" 
                                        onClick={handleStartTournament}
                                        disabled={!!error}
                                    >
                                        Start Tournament
                                    </button>
                                )}
                                {status === TournamentStatus.Running && (
                                    <>
                                        <button 
                                            className="btn btn-primary mb-2 w-100" 
                                            onClick={handleNextLevel}
                                            disabled={!!error}
                                        >
                                            Next Level
                                        </button>
                                        <button 
                                            className="btn btn-warning mb-2 w-100" 
                                            onClick={handlePauseResume}
                                            disabled={!!error}
                                        >
                                            Pause
                                        </button>
                                    </>
                                )}
                                {status === TournamentStatus.Break && (
                                    <button 
                                        className="btn btn-warning mb-2 w-100" 
                                        onClick={handlePauseResume}
                                        disabled={!!error}
                                    >
                                        Resume
                                    </button>
                                )}
                                <button 
                                    className="btn btn-danger mb-2 w-100" 
                                    onClick={handleEndTournament}
                                    disabled={!!error}
                                >
                                    End Tournament
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}