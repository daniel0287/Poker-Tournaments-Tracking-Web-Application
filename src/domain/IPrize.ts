import { IPlacement } from "./IPlacement";
import { IUnit } from "./IUnit";

export interface IPrize {
    id: string;
    placementId: string;
    unitId?: string;
    type: string;
    amount: number;
    name: string;
    description?: string;

    placement?: IPlacement;
    unit?: IUnit;
}
