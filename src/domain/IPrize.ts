export interface IPrize {
    id: string;
    placementId: string;
    type: string;
    amount: number;
    name: string;
    description?: string;
    placement?: {
        number: number;
    };
}
