import { ITournament } from "./ITournament";

export interface ILocation {
    id: string;
    address: string;
    appUserId: string;
    tournament?: ITournament[];
}