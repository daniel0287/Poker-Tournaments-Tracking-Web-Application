import axios, { AxiosError } from "axios";
import { IResultObject } from "./IResultObject";
import { ITournament } from "@/domain/ITournament";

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
            return {
                errors: [JSON.stringify(error)]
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
            console.log("Update response:", response);  // Log the response for debugging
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
            // Manually construct the full URL
            const fullUrl = `${TOURNAMENT_API_BASE_URL}/Tournaments/${tournamentId}/register`;
            console.log(`Full URL: ${fullUrl}`); // Log the full URL

            // Make the POST request manually
            const response = await axios.post<any>(fullUrl, {}, {
                headers: {
                    "Authorization": "Bearer " + jwt,
                    "Content-Type": "application/json" // Add this line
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
}
