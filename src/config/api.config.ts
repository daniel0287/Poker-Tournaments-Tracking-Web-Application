export const API_CONFIG = {
    baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5001',
    version: 'v1',
    endpoints: {
        account: 'identity/Account',
        tournaments: 'Tournaments',
        locations: 'Locations',
        tables: 'Tables',
        prizes: 'Prizes',
        placements: 'Placements',
        tournamentTypes: 'TournamentTypes',
        userInTournaments: 'UserInTournaments',
        blindLevels: 'BlindLevels',
        statistics: 'Statistics',
    },
    auth: {
        tokenKey: 'jwt_token',
        refreshTokenKey: 'refresh_token',
        expiresInMinutes: 60,
    },
    pagination: {
        defaultPageSize: 10,
        maxPageSize: 50
    },
    timeouts: {
        default: 10000, // 10 seconds
        long: 30000     // 30 seconds
    }
} as const;

// API response status codes
export const API_STATUS = {
    OK: 200,
    CREATED: 201,
    NO_CONTENT: 204,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    INTERNAL_SERVER_ERROR: 500
} as const;

// Tournament-specific configurations
export const TOURNAMENT_CONFIG = {
    maxPlayersPerTable: 9,
    minPlayersPerTable: 2,
    defaultStartingChips: 20000,
    defaultLevelDuration: 20, // minutes
    breakDuration: 15, // minutes
    lateRegistrationPeriod: 120, // minutes
    minimumPlayers: 4,
    defaultRakePercentage: 10,
} as const;