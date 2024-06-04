import { IDealer } from "./IDealer";
import { ITournament } from "./ITournament";

export interface ITable {
    id: string;
    tournamentId: string;
    tournament?: ITournament;
    number: number;
    dealers?: IDealer[];
}
