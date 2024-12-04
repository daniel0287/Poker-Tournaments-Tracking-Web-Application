import axios, { AxiosError } from "axios";
import { IResultObject } from "./IResultObject";
import { ITournament, TournamentStatus } from "@/domain/ITournament";
import { IUserInTournament } from "@/domain/IUserInTournament";
import { IBlindLevel } from '@/domain/IBlindLevel';

const TOURNAMENT_API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:5001/api/v1';

export default class TournamentService {
    private constructor() {}

    private static httpClient = axios.create({
        baseURL: TOURNAMENT_API_BASE_URL,
    });

    static async getAll(jwt: string): Promise<IResultObject<ITournament[]>> {
        try {
            const response = await TournamentService.httpClient.get<ITournament[]>("Tournaments", {
                headers: {
                    "Authorization": "Bearer " + jwt
                }
            });
            if (response.status < 300) {
                return {
                    data: response.data
                };
            }
            return {
                errors: [response.status.toString() + " " + response.statusText]
            };
        } catch (error: any) {
            return {
                errors: [JSON.stringify(error)]
            };
        }
    }

    static async getById(jwt: string, id: string): Promise<IResultObject<ITournament>> {
        try {
            const response = await TournamentService.httpClient.get<ITournament>(`Tournaments/${id}`, {
                headers: {
                    "Authorization": "Bearer " + jwt
                }
            });
            if (response.status < 300) {
                return {
                    data: response.data
                };
            }
            return {
                errors: [response.status.toString() + " " + response.statusText]
            };
        } catch (error: any) {
            return {
                errors: [error.response?.data?.message || error.message || JSON.stringify(error)]
            };
        }
    }

    static async create(jwt: string, tournament: ITournament): Promise<IResultObject<ITournament>> {
        try {
            const response = await TournamentService.httpClient.post<ITournament>("Tournaments", tournament, {
                headers: {
                    "Authorization": "Bearer " + jwt,
                    "Content-Type": "application/json"
                }
            });
            if (response.status < 300) {
                return {
                    data: response.data
                };
            }
            return {
                errors: [response.status.toString() + " " + response.statusText]
            };
        } catch (error: any) {
            const errorMessage = error.response?.data?.error || error.message || JSON.stringify(error);
            return {
                errors: [errorMessage]
            };
        }
    }

    static async update(jwt: string, id: string, tournament: ITournament): Promise<IResultObject<ITournament>> {
        try {
            const response = await TournamentService.httpClient.put<ITournament>(`Tournaments/${id}`, tournament, {
                headers: {
                    "Authorization": "Bearer " + jwt,
                    "Content-Type": "application/json"
                }
            });
            console.log("Update response:", response);
            if (response.status === 204) {
                return {
                    data: tournament
                };
            } else if (response.status < 300) {
                return {
                    data: response.data
                };
            }
            return {
                errors: [response.status.toString() + " " + response.statusText]
            };
        } catch (error: any) {
            return {
                errors: [error.response?.data?.message || error.message || JSON.stringify(error)]
            };
        }
    }

    static async delete(jwt: string, id: string): Promise<IResultObject<null>> {
        try {
            const response = await TournamentService.httpClient.delete<null>(`Tournaments/${id}`, {
                headers: {
                    "Authorization": "Bearer " + jwt
                }
            });
            if (response.status < 300) {
                return {
                    data: null
                };
            }
            return {
                errors: [response.status.toString() + " " + response.statusText]
            };
        } catch (error: any) {
            return {
                errors: [JSON.stringify(error)]
            };
        }
    }

    static async registerUserToTournament(tournamentId: string, jwt: string): Promise<IResultObject<any>> {
        try {
            const response = await axios.post<any>(`${TOURNAMENT_API_BASE_URL}/Tournaments/${tournamentId}/register`, {}, {
                headers: {
                    "Authorization": "Bearer " + jwt,
                    "Content-Type": "application/json"
                }
            });

            if (response.status < 300) {
                return { data: response.data };
            }
            return { errors: [response.status.toString() + " " + response.statusText] };
        } catch (error) {
            if (axios.isAxiosError(error)) {
                const errorResponse = error.response?.data as any;
                return { errors: [errorResponse?.error || "An unexpected error occurred."] };
            } else {
                return { errors: [error instanceof Error ? error.message : "An unknown error occurred."] };
            }
        }
    }


    static async isUserRegistered(tournamentId: string, userId: string, jwt: string): Promise<IResultObject<boolean>> {
        try {
            const response = await TournamentService.httpClient.get<boolean>(
                `Tournaments/${tournamentId}/is-registered/${userId}`,
                {
                    headers: {
                        "Authorization": "Bearer " + jwt
                    }
                }
            );

            if (response.status < 300) {
                return { data: response.data };
            }
            return { errors: [response.status.toString() + " " + response.statusText] };
        } catch (error) {
            if (axios.isAxiosError(error)) {
                const errorResponse = error.response?.data as any;
                return { errors: [errorResponse?.error || "An unexpected error occurred."] };
            } else {
                return { errors: [error instanceof Error ? error.message : "An unknown error occurred."] };
            }
        }
    }

    static async unregisterUserFromTournament(tournamentId: string, userId: string, jwt: string): Promise<IResultObject<any>> {
        try {
            const response = await TournamentService.httpClient.delete(
                `Tournaments/${tournamentId}/unregister/${userId}`,
                {
                    headers: {
                        "Authorization": "Bearer " + jwt
                    }
                }
            );

            console.log('Unregister response:', response);
    
            if (response.status < 300) {
                return { data: true };
            }
            return { errors: [response.status.toString() + " " + response.statusText] };
        } catch (error) {
            console.error('Unregister error:', error);
            if (axios.isAxiosError(error)) {
                const errorResponse = error.response?.data as any;
                return { errors: [errorResponse?.error || "An unexpected error occurred."] };
            } else {
                return { errors: [error instanceof Error ? error.message : "An unknown error occurred."] };
            }
        }
    }

    static async getUserInTournaments(tournamentId: string, jwt: string): Promise<IResultObject<IUserInTournament[]>> {
        try {
            const response = await TournamentService.httpClient.get<IUserInTournament[]>(
                `/Tournaments/${tournamentId}/registrations`,
                {
                    headers: {
                        "Authorization": "Bearer " + jwt
                    }
                }
            );
            if (response.status < 300) {
                return { data: response.data };
            }
            return {
                errors: [response.status.toString() + " " + response.statusText]
            };
        } catch (error: any) {
            return {
                errors: [JSON.stringify(error)]
            };
        }
    }

    static async updateStatus(jwt: string, id: string, status: TournamentStatus): Promise<IResultObject<ITournament>> {
        try {
            const response = await TournamentService.httpClient.patch<ITournament>(`Tournaments/${id}/status`, 
                { status },
                {
                    headers: {
                        "Authorization": "Bearer " + jwt,
                        "Content-Type": "application/json"
                    }
                }
            );
            if (response.status < 300) {
                return {
                    data: response.data
                };
            }
            return {
                errors: [response.status.toString() + " " + response.statusText]
            };
        } catch (error: any) {
            return {
                errors: [JSON.stringify(error)]
            };
        }
    }

    static async getMyTournaments(jwt: string): Promise<IResultObject<ITournament[]>> {
        try {
            const response = await TournamentService.httpClient.get<ITournament[]>(
                'Tournaments/my-tournaments',
                {
                    headers: {
                        "Authorization": "Bearer " + jwt
                    }
                }
            );
    
            if (response.status < 300) {
                return {
                    data: response.data
                };
            }
            return {
                errors: [response.status.toString() + " " + response.statusText]
            };
        } catch (error: any) {
            return {
                errors: [JSON.stringify(error)]
            };
        }
    }

    static async startTournament(jwt: string, id: string): Promise<IResultObject<ITournament>> {
        try {
            const response = await this.httpClient.post<ITournament>(
                `Tournaments/${id}/start`, 
                {},
                { headers: { "Authorization": "Bearer " + jwt } }
            );
            
            if (response.status < 300) {
                return { data: response.data };
            }
            return { errors: [response.status.toString() + " " + response.statusText] };
        } catch (error: any) {
            return { errors: [JSON.stringify(error)] };
        }
    }
    
    static async nextLevel(jwt: string, id: string): Promise<IResultObject<IBlindLevel>> {
        try {
            const response = await this.httpClient.post<IBlindLevel>(
                `Tournaments/${id}/next-level`,
                {},
                {
                    headers: {
                        "Authorization": "Bearer " + jwt
                    }
                }
            );
            if (response.status < 300) {
                return { data: response.data };
            }
            return { errors: [response.status.toString() + " " + response.statusText] };
        } catch (error: any) {
            return { errors: [JSON.stringify(error)] };
        }
    }
    
    static async pauseTournament(jwt: string, id: string): Promise<IResultObject<ITournament>> {
        try {
            const response = await this.httpClient.post<ITournament>(
                `Tournaments/${id}/pause`,
                {},
                {
                    headers: {
                        "Authorization": "Bearer " + jwt
                    }
                }
            );
            if (response.status < 300) {
                return { data: response.data };
            }
            return { errors: [response.status.toString() + " " + response.statusText] };
        } catch (error: any) {
            return { errors: [JSON.stringify(error)] };
        }
    }
    
    static async eliminatePlayer(
        jwt: string, 
        tournamentId: string, 
        userId: string, 
        position: number
    ): Promise<IResultObject<void>> {
        try {
            const response = await this.httpClient.post(
                `Tournaments/${tournamentId}/eliminate/${userId}`,
                { position },
                {
                    headers: {
                        "Authorization": "Bearer " + jwt
                    }
                }
            );
            if (response.status < 300) {
                return { data: undefined };
            }
            return { errors: [response.status.toString() + " " + response.statusText] };
        } catch (error: any) {
            return { errors: [JSON.stringify(error)] };
        }
    }
}
