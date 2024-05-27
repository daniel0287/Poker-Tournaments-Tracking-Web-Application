import { IPrize } from "./IPrize";
import { ITournament } from "./ITournament";

export interface IPlacement {
    id: string;
    tournamentId: string;
    number: number;
    tournament?: ITournament;
    prizes?: IPrize[];
}
