import { IPrize } from "./IPrize";

export interface IUnit {
    id: string;
    name: string;
    prizes?: IPrize[];
}
