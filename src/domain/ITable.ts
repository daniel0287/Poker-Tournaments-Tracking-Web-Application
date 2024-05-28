import { IDealer } from "./IDealer";

export interface ITable {
    id: string;
    tournamentId: string;
    number: number;
    dealers?: IDealer[];
}
