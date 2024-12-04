import { IBlindLevel } from "../IBlindLevel";

export interface ITournamentStatistics {
    tournamentId: string;
    totalPrizePool: number;
    registeredPlayers: number;
    activePlayers: number;
    averageStack: number;
    currentLevel: IBlindLevel;
    eliminatedPlayers: number;
    rebuys: number;
    addOns: number;
    startTime?: Date;
    endTime?: Date;
    totalDuration?: string;
}
