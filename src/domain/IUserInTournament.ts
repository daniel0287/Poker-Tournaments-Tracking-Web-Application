import { ITournament } from "./ITournament";

export interface IUserInTournament {
    id: string;
    tournamentId: string;
    tournament?: ITournament;
    appUserId: string;
}
