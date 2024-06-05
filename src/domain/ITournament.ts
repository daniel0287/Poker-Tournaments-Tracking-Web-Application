    import { IDealer } from "./IDealer";
import { ILocation } from "./ILocation";
    import { IPlacement } from "./IPlacement";
    import { ITable } from "./ITable";
    import { ITournamentType } from "./ITournamentType";
    import { IUserInTournament } from "./IUserInTournament";

    export interface ITournament {
        id: string;
        tournamentTypeId?: string;
        locationId?: string;
        appUserId: string;
        title: string;
        description?: string;
        date: string;
        lateReg: string;
        startTime: string;
        endTime: string;
        buyIn: number;
        maxPlayers: number;
        registeredPlayers: number;
        tournamentType?: ITournamentType;
        placements?: IPlacement[];
        location?: ILocation;
        userInTournaments?: IUserInTournament[];
        tables?: ITable[];
        dealers?: IDealer[];
    }
