import { IAppUser } from "./IAppUser";

export interface IAppRefreshToken {
    appUserId: string;
    appUser?: IAppUser;
}
