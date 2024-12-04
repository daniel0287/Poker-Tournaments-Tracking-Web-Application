export interface ICreatePrizeDto {
    placementId: string;
    type: string;
    amount: number;
    name: string;
    description?: string;
}