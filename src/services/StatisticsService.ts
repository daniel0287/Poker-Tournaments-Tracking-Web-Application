// services/StatisticsService.ts
import { IPlayerStatistics } from '@/domain/statistics/IPlayerStatistics';
import { BaseApiService } from './base/BaseApiService';
import { IResultObject } from './IResultObject';
import { API_CONFIG } from '@/config/api.config';
import { ITournamentStatistics } from '@/domain/statistics/ITournamentStatistics';

export class StatisticsService extends BaseApiService {
    constructor() {
        super(API_CONFIG.endpoints.statistics);
    }

    static async getTournamentStats(jwt: string, tournamentId: string): Promise<IResultObject<ITournamentStatistics>> {
        try {
            const response = await this.httpClient.get<ITournamentStatistics>(
                `/tournament/${tournamentId}`,
                { headers: this.getAuthHeaders(jwt) }
            );
            return this.handleResponse(response);
        } catch (error) {
            return this.handleError<ITournamentStatistics>(error);
        }
    }

    static async getPlayerStats(jwt: string, playerId: string): Promise<IResultObject<IPlayerStatistics>> {
        try {
            const response = await this.httpClient.get<IPlayerStatistics>(
                `/player/${playerId}`,
                { headers: this.getAuthHeaders(jwt) }
            );
            return this.handleResponse(response);
        } catch (error) {
            return this.handleError<IPlayerStatistics>(error);
        }
    }
}