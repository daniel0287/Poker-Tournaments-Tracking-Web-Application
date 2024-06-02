import axios from "axios";
import { IResultObject } from "./IResultObject";
import { ITournament } from "@/domain/ITournament";

export default class TournamentService {
    private constructor() {}

    private static httpClient = axios.create({
        baseURL: 'http://localhost:5001/api/v1/Tournaments',
    });

    static async getAll(jwt: string): Promise<IResultObject<ITournament[]>> {
        try {
            const response = await TournamentService.httpClient.get<ITournament[]>("", {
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
            const response = await TournamentService.httpClient.get<ITournament>(`/${id}`, {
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
            const response = await TournamentService.httpClient.post<ITournament>("", tournament, {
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
            const response = await TournamentService.httpClient.put<ITournament>(`/${id}`, tournament, {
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
            const response = await TournamentService.httpClient.delete<null>(`/${id}`, {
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
}
