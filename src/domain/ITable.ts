export interface ITable {
    id: string;
    tournamentId: string;
    number: number;
    maxSeats: number;
    isActive: boolean;
    breakUntil?: Date;
    isBalancingTable: boolean;
    tournament?: {
        title: string;
    };
    playersAtTable?: Array<{
        id: string;
    }>;
}
