import axios from "axios";
import { IResultObject } from "./IResultObject";
import { ITournamentType } from "@/domain/ITournamentType";

export default class TournamentTypeService {
    private constructor() {}

    private static httpClient = axios.create({
        baseURL: 'http://localhost:5001/api/v1/TournamentTypes',
    });

    static async getAll(jwt: string): Promise<IResultObject<ITournamentType[]>> {
        try {
            const response = await TournamentTypeService.httpClient.get<ITournamentType[]>("", {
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

    static async getById(jwt: string, id: string): Promise<IResultObject<ITournamentType>> {
        try {
            const response = await TournamentTypeService.httpClient.get<ITournamentType>(`/${id}`, {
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

    static async create(jwt: string, tournamentType: ITournamentType): Promise<IResultObject<ITournamentType>> {
        try {
            const response = await TournamentTypeService.httpClient.post<ITournamentType>("", tournamentType, {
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

    static async update(jwt: string, id: string, tournamentType: ITournamentType): Promise<IResultObject<ITournamentType>> {
        try {
            const response = await TournamentTypeService.httpClient.put<ITournamentType>(`/${id}`, tournamentType, {
                headers: {
                    "Authorization": "Bearer " + jwt,
                    "Content-Type": "application/json"
                }
            });
            console.log("Update response:", response);  // Log the response for debugging
            if (response.status === 204) {
                return {
                    data: tournamentType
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
            const response = await TournamentTypeService.httpClient.delete<null>(`/${id}`, {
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
