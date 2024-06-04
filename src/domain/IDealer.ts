import { ITournament } from "./ITournament";

export interface IDealer {
    id: string;
    tournamentId: string;
    username: string;
    tournament?: ITournament;
}
