import { IAppUser } from "./identity/IAppUser";

export interface ILocation {
    id: string;
    address: string;
    appUserId: string;
    appUser?: IAppUser;
}