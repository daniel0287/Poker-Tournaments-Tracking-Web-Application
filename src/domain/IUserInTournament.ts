export interface IUserInTournament {
    id: string;
    tournamentId: string;
    appUserId?: string;  // Can be optional since we get it from appUser
    chipCount?: number | null;
    tablePosition?: number | null;
    isActive: boolean;
    registeredAt: string;
    eliminatedAt?: string | null;
    finalPosition?: number | null;
    prizeWon?: number | null;
    rebuyCount: number;
    hasAddOn: boolean;
    tableId?: string | null;
    // Metadata fields
    createdAt?: string;
    createdBy?: string;
    updatedAt?: string;
    updatedBy?: string;
    // Navigation properties
    tournament?: {
        id: string;
        title: string;
    };
    table?: {
        number: number;
    } | null;
    appUser?: {
        id: string;
        firstName: string;
        lastName: string;
    };
}