import { IBlindLevel } from "./IBlindLevel";
import { ILocation } from "./ILocation";
import { IPlacement } from "./IPlacement";
import { ITournamentType } from "./ITournamentType";
import { IUserInTournament } from "./IUserInTournament";

export enum TournamentStatus {
    Draft = "Draft",
    Scheduled = "Scheduled",
    RegistrationOpen = "RegistrationOpen",
    LatePeriod = "LatePeriod",
    Running = "Running",
    Break = "Break",
    FinalTable = "FinalTable",
    Completed = "Completed",
    Cancelled = "Cancelled"
}

export interface ITournament {
    id: string;
    appUserId: string;
    tournamentTypeId?: string;
    locationId?: string;
    title: string;
    description?: string;
    date: string;
    lateReg: string;
    startTime: string;
    endTime: string;
    buyIn: number;
    maxPlayers: number;
    registeredPlayers: number;
    playersInPlay: number;      // Add this
    eliminatedPlayers: number;  // Add this if not already present
    status: TournamentStatus;
    prizePool: number;
    rake?: number;
    startingChips: number;

    location?: ILocation;
    tournamentType?: ITournamentType;
    placements?: IPlacement[];
    userInTournaments?: IUserInTournament[];
    blindLevels?: IBlindLevel[];
}
