import * as signalR from '@microsoft/signalr';
import { ITournament } from '@/domain/ITournament';
import { IBlindLevel } from '@/domain/IBlindLevel';
import { IUserInTournament } from '@/domain/IUserInTournament';

export class TournamentHubService {
    private static connection: signalR.HubConnection | null = null;
    private static isInitialized = false;
    private static connectionPromise: Promise<void> | null = null;
    private static registeredCallbacks: Set<Function> = new Set();

    static async initialize(jwt: string) {
        if (this.isInitialized && this.connection?.state === signalR.HubConnectionState.Connected) {
            console.log('Connection already established');
            return;
        }

        if (this.connectionPromise) {
            console.log('Connection in progress, waiting...');
            await this.connectionPromise;
            return;
        }

        try {
            this.connectionPromise = (async () => {
                if (this.connection?.state === signalR.HubConnectionState.Connected) {
                    await this.connection.stop();
                }

                const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5001';
                this.connection = new signalR.HubConnectionBuilder()
                    .withUrl(`${baseUrl}/api/v1/tournamentHub`, {
                        accessTokenFactory: () => jwt,
                        withCredentials: true
                    })
                    .withAutomaticReconnect()
                    .configureLogging(signalR.LogLevel.Information)
                    .build();

                this.connection.onclose((error) => {
                    console.log('Connection closed:', error);
                    this.isInitialized = false;
                });

                await this.connection.start();
                this.isInitialized = true;
                console.log('SignalR connection established successfully');
            })();

            await this.connectionPromise;
        } catch (error) {
            console.error('Failed to initialize connection:', error);
            throw error;
        } finally {
            this.connectionPromise = null;
        }
    }

    static async startTournament(tournamentId: string) {
        if (!this.connection) throw new Error('No connection');
        await this.connection.invoke('StartTournament', tournamentId);
    }

    static async endTournament(tournamentId: string) {
        if (!this.connection) throw new Error('No connection');
        await this.connection.invoke('EndTournament', tournamentId);
    }

    static async advanceToNextLevel(tournamentId: string) {
        if (!this.connection) throw new Error('No connection');
        await this.connection.invoke('AdvanceToNextLevel', tournamentId);
    }

    static async pauseTournament(tournamentId: string) {
        if (!this.connection) throw new Error('No connection');
        await this.connection.invoke('PauseTournament', tournamentId);
    }

    static async resumeTournament(tournamentId: string) {
        if (!this.connection) throw new Error('No connection');
        await this.connection.invoke('ResumeTournament', tournamentId);
    }

    static async joinTournament(tournamentId: string) {
        if (!this.connection || this.connection.state !== signalR.HubConnectionState.Connected) {
            throw new Error('Connection not initialized');
        }

        try {
            await this.connection.invoke('JoinTournamentGroup', tournamentId);
            console.log('Successfully joined tournament group:', tournamentId);
        } catch (err) {
            console.error('Error joining tournament group:', err);
            throw err;
        }
    }

    static async leaveTournament(tournamentId: string) {
        try {
            if (this.connection && this.connection.state === signalR.HubConnectionState.Connected) {
                await this.connection.invoke('LeaveTournamentGroup', tournamentId);
                console.log('Successfully left tournament group:', tournamentId);
            }
        } catch (err) {
            console.error('Error leaving tournament group:', err);
            throw err;
        }
    }

    static onTournamentUpdate(callback: (tournament: ITournament) => void) {
        if (!this.connection) {
            console.error('Cannot register tournament update handler: connection not initialized');
            return;
        }
        
        this.registeredCallbacks.add(callback);
        this.connection.on('TournamentStatusUpdated', callback);
    }

    static onBlindLevelUpdate(callback: (blindLevel: IBlindLevel) => void) {
        if (!this.connection) {
            console.error('Cannot register blind level update handler: connection not initialized');
            return;
        }
        
        this.registeredCallbacks.add(callback);
        this.connection.on('BlindLevelUpdated', callback);
    }

    static onPlayerCountUpdate(callback: (count: number) => void) {
        if (!this.connection) {
            console.error('Cannot register player count update handler: connection not initialized');
            return;
        }
        
        this.connection.on('PlayerCountUpdated', (data) => {
            console.log('Received player count update:', data);
            callback(data);
        });
    }

    static async disconnect() {
        if (this.connection) {
            this.registeredCallbacks.forEach(callback => {
                this.connection!.off('TournamentStatusUpdated', callback as any);
                this.connection!.off('BlindLevelUpdated', callback as any);
            });
            this.registeredCallbacks.clear();
        }
    
        if (this.connection?.state === signalR.HubConnectionState.Connected) {
            try {
                await this.connection.stop();
                console.log('SignalR connection stopped');
            } catch (err) {
                console.error('Error stopping SignalR connection:', err);
            }
        }
        this.isInitialized = false;
    }

    static async eliminatePlayer(tournamentId: string, userId: string, finalPosition: number) {
        if (!this.connection) throw new Error('No connection');
        await this.connection.invoke('EliminatePlayer', tournamentId, userId, finalPosition);
    }
    
    static onPlayerEliminated(callback: (registration: IUserInTournament) => void) {
        if (!this.connection) {
            console.error('Cannot register player elimination handler: connection not initialized');
            return;
        }
        this.registeredCallbacks.add(callback);
        this.connection.on('PlayerEliminated', callback);
    }
}