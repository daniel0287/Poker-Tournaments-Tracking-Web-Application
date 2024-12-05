export interface IUserInTournament {
    id: string;
    tournamentId: string;
    appUserId: string;
    tableId?: string;
    chipCount?: number | null;
    tablePosition?: number | null;
    isActive: boolean;
    registeredAt: Date;
    eliminatedAt?: Date | null;
    finalPosition?: number | null;
    prizeWon?: number | null;
    rebuyCount: number;
    hasAddOn: boolean;
    tournament?: {
        id: string;
        title: string;
    };
    table?: {
        number: number;
    };
    appUser?: {
        id: string;
        firstName: string;
        lastName: string;
    };
}