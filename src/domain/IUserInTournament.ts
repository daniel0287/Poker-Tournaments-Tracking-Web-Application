export interface IUserInTournament {
    id: string;
    tournamentId: string;
    appUserId: string;
    tableId?: string;
    chipCount?: number;
    tablePosition?: number;
    isActive: boolean;
    registeredAt: Date;
    eliminatedAt?: Date;
    finalPosition?: number;
    prizeWon?: number;
    rebuyCount: number;
    hasAddOn: boolean;
    tournament?: {
        title: string;
    };
    table?: {
        number: number;
    };
    appUser?: {
        firstName: string;
        lastName: string;
    };
}
