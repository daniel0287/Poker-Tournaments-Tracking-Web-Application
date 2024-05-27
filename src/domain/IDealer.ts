import { IDealerOnTable } from './IDealerOnTable';

export interface IDealer {
    id: string;
    tournamentId: string;
    username: string;
    dealerOnTables?: IDealerOnTable[];
    createdBy?: string;
    createdAt?: Date;
    updatedBy?: string;
    updatedAt?: Date;
}
