export enum BlindStructure {
    Regular = "Regular",
    Turbo = "Turbo",
    HyperTurbo = "HyperTurbo",
    Custom = "Custom"
}

export interface ITournamentType {
    id: string;
    name: string;
    playersPerTable: number;
    levelLength: number;
    bbAnte: boolean;
    startingChips: number;
    breakTime: string;
    breakEveryXLevels: number;
    blindStructure: BlindStructure;
}
