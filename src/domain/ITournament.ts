import { ILocation } from "./ILocation";
import { IPlacement } from "./IPlacement";
import { ITable } from "./ITable";
import { ITournamentType } from "./ITournamentType";
import { IUserInTournament } from "./IUserInTournament";

export interface ITournament {
    id: string;
    appUserId: string;
    tournamentTypeId?: string;
    userInTournamentsId: string;
    locationId?: string;
    title: string;
    description?: string;
    date: string;
    lateReg: string;
    startTime: string;
    endTime: string;
    buyIn: number;
    maxPlayers: number;
    tournamentType?: ITournamentType;
    placements?: IPlacement[];
    location?: ILocation;
    userInTournaments?: IUserInTournament[];
    tables?: ITable[];
}
