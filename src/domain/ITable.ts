import { IDealerOnTable } from "./IDealerOnTable";
import { ITournament } from "./ITournament";

export interface ITable {
    id: string;
    tournamentId: string;
    number: number;
    tournament?: ITournament;
    dealerOnTables?: IDealerOnTable[];
    createdBy?: string;
    createdAt?: string;
    updatedBy?: string;
    updatedAt?: string;
}
