import { IPlacement } from "./IPlacement";

export interface IPrize {
    id: string;
    placementId: string;
    unitId?: string;
    type: string;
    amount: number;
    name: string;
    description?: string;

    placement?: IPlacement;
}
