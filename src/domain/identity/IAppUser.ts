import { ILocation } from "../ILocation";
import { IUserInTournament } from "../IUserInTournament";
import { IAppRefreshToken } from "./IAppRefreshToken";

export interface IAppUser {
    firstName: string;
    lastName: string;
    userInTournaments?: IUserInTournament[];
    locations?: ILocation[];
    refreshTokens?: IAppRefreshToken[];
}
