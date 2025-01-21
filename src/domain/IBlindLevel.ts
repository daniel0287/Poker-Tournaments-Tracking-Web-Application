export interface IBlindLevel {
    id: string;
    tournamentId: string;
    level: number;
    smallBlind: number;
    bigBlind: number;
    ante?: number;
    duration: number;
    isBreak?: boolean;
    startTime: Date;
    endTime?: Date;
}