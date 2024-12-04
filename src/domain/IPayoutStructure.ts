export interface IPayoutStructure {
    id: string;
    tournamentId: string;
    position: number;
    percentage: number;
    amount?: number;
}