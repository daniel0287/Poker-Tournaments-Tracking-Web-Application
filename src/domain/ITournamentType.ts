import { ITournament } from "./ITournament";

export interface ITournamentType {
    id: string;
    name: string;
    playersPerTable: number;
    levelLength: number;
    bbAnte: boolean;
    tournaments?: ITournament[];
}
