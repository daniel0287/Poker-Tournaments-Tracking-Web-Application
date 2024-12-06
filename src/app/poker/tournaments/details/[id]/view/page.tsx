"use client";

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ITournament, TournamentStatus } from '@/domain/ITournament';
import { IBlindLevel } from '@/domain/IBlindLevel';
import { TournamentHubService } from '@/services/TournamentHubService';
import { BlindLevelService } from '@/services/BlindLevelService';

export default function TournamentView() {
    const params = useParams();
    const tournamentId = params.id as string;
    const [tournament, setTournament] = useState<ITournament | null>(null);
    const [currentBlindLevel, setCurrentBlindLevel] = useState<IBlindLevel | null>(null);
    const [timer, setTimer] = useState<number>(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadTournamentData = async () => {
            const jwt = localStorage.getItem('jwt');
            if (!jwt || !tournamentId) return;

            try {
                await TournamentHubService.initialize(jwt);
                await TournamentHubService.joinTournament(tournamentId);

                // Set up event handlers
                TournamentHubService.onTournamentUpdate((updatedTournament) => {
                    console.log('Tournament update:', updatedTournament);
                    setTournament(updatedTournament);
                });

                TournamentHubService.onBlindLevelUpdate((blindLevel) => {
                    console.log('Blind level update:', blindLevel);
                    setCurrentBlindLevel(blindLevel);
                    if (blindLevel.duration) {
                        setTimer(blindLevel.duration * 60);
                    }
                });

                // Get current blind level
                const levelResponse = await BlindLevelService.getCurrentLevel(jwt, tournamentId);
                if (levelResponse.data) {
                    setCurrentBlindLevel(levelResponse.data);
                    setTimer(levelResponse.data.duration * 60);
                }
            } catch (error) {
                console.error('Error loading tournament:', error);
                setError('Failed to load tournament data');
            } finally {
                setLoading(false);
            }
        };

        loadTournamentData();

        return () => {
            TournamentHubService.disconnect();
        };
    }, [tournamentId]);

    // Timer update
    useEffect(() => {
        if (tournament?.status !== TournamentStatus.Running) return;

        const interval = setInterval(() => {
            setTimer(prev => Math.max(0, prev - 1));
        }, 1000);

        return () => clearInterval(interval);
    }, [tournament?.status]);

    if (loading) return <div>Loading tournament data...</div>;
    if (error) return <div className="alert alert-danger">{error}</div>;
    if (!tournament) return <div>Tournament not found</div>;

    return (
        <div className="container mt-4">
            <div className="row">
                <div className="col-md-8">
                    <div className="card mb-4">
                        <div className="card-header">
                            <h2>{tournament.title}</h2>
                        </div>
                        <div className="card-body">
                            <div className="row">
                                <div className="col-6">
                                    <h3>Current Level</h3>
                                    {currentBlindLevel && (
                                        <>
                                            <p>Level: {currentBlindLevel.level}</p>
                                            <p>Small Blind: {currentBlindLevel.smallBlind}</p>
                                            <p>Big Blind: {currentBlindLevel.bigBlind}</p>
                                            {(currentBlindLevel.ante ?? 0) > 0 && <p>Ante: {currentBlindLevel.ante}</p>}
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
                            <p>Status: {TournamentStatus[tournament.status]}</p>
                            <p>Players Remaining: {tournament.playersInPlay} / {tournament.registeredPlayers}</p>
                            <p>Average Stack: {tournament.startingChips * tournament.registeredPlayers / tournament.playersInPlay}</p>
                            <p>Prize Pool: ${tournament.prizePool}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}