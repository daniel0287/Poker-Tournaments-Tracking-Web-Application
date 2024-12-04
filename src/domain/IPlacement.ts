import { IPrize } from "./IPrize";

export interface IPlacement {
    id: string;
    tournamentId: string;
    number: number;
    percentageOfPrizePool: number;
    tournament?: {
        title: string;
    };
    prizes?: Array<{
        id: string;
    }>;
}
