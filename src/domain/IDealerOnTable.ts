import { IDealer } from "./IDealer";
import { ITable } from "./ITable";

export interface IDealerOnTable {
    id: string;
    dealerId: string;
    tableId: string;
    startTime: string;
    endTime: string;
    dealer?: IDealer;
    table?: ITable;
    createdBy?: string;
    createdAt?: string;
    updatedBy?: string;
    updatedAt?: string;
}
