import axios from "axios";
import { IResultObject } from "./IResultObject";
import { IUserInTournament } from "@/domain/IUserInTournament";

export default class UserInTournamentService {
    private constructor() {}

    private static httpClient = axios.create({
        baseURL: 'http://localhost:5001/api/v1/UserInTournaments',
    });

    static async getAll(jwt: string): Promise<IResultObject<IUserInTournament[]>> {
        try {
            const response = await UserInTournamentService.httpClient.get<IUserInTournament[]>("", {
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

    static async getById(jwt: string, id: string): Promise<IResultObject<IUserInTournament>> {
        try {
            const response = await UserInTournamentService.httpClient.get<IUserInTournament>(`/${id}`, {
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

    static async create(jwt: string, userInTournament: IUserInTournament): Promise<IResultObject<IUserInTournament>> {
        try {
            const response = await UserInTournamentService.httpClient.post<IUserInTournament>("", userInTournament, {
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

    static async update(jwt: string, id: string, userInTournament: IUserInTournament): Promise<IResultObject<IUserInTournament>> {
        try {
            console.log('Sending update request for ID:', id);
            console.log('Update data:', userInTournament);

            const response = await UserInTournamentService.httpClient.put<IUserInTournament>(`/${id}`, userInTournament, {
                headers: {
                    "Authorization": "Bearer " + jwt,
                    "Content-Type": "application/json"
                }
            });
            console.log("Update response:", response);

            if (response.status === 204) {
                return {
                    data: userInTournament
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
            console.error('Update error:', error);
            return {
                errors: [error.response?.data?.message || error.message || JSON.stringify(error)]
            };
        }
    }
    
    

    static async delete(jwt: string, id: string): Promise<IResultObject<null>> {
        try {
            const response = await UserInTournamentService.httpClient.delete<null>(`/${id}`, {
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
