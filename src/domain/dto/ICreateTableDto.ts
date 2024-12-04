export interface ICreateTableDto {
    tournamentId: string;
    number: number;
    maxSeats: number;
    isActive: boolean;
    isBalancingTable: boolean;
}