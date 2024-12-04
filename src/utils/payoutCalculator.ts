export const generateDefaultPayoutStructure = (playerCount: number): { position: number; percentage: number }[] => {
    if (playerCount <= 6) {
        return [
            { position: 1, percentage: 65 },
            { position: 2, percentage: 35 }
        ];
    } else if (playerCount <= 9) {
        return [
            { position: 1, percentage: 50 },
            { position: 2, percentage: 30 },
            { position: 3, percentage: 20 }
        ];
    } else {
        return [
            { position: 1, percentage: 40 },
            { position: 2, percentage: 25 },
            { position: 3, percentage: 15 },
            { position: 4, percentage: 12 },
            { position: 5, percentage: 8 }
        ];
    }
};