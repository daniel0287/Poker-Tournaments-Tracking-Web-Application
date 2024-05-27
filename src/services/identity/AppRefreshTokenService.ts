import axios from "axios";
import { IResultObject } from "../IResultObject";
import { IAppRefreshToken } from "@/domain/identity/IAppRefreshToken";

export default class AppRefreshTokenService {
    private constructor() {}

    private static httpClient = axios.create({
        baseURL: 'http://localhost:5001/api/v1/AppRefreshTokens',
    });

    static async getAll(jwt: string): Promise<IResultObject<IAppRefreshToken[]>> {
        try {
            const response = await AppRefreshTokenService.httpClient.get<IAppRefreshToken[]>("", {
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

    static async create(jwt: string, appRefreshToken: IAppRefreshToken): Promise<IResultObject<IAppRefreshToken>> {
        try {
            const response = await AppRefreshTokenService.httpClient.post<IAppRefreshToken>("", appRefreshToken, {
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

    static async update(jwt: string, id: string, appRefreshToken: IAppRefreshToken): Promise<IResultObject<IAppRefreshToken>> {
        try {
            const response = await AppRefreshTokenService.httpClient.put<IAppRefreshToken>(`/${id}`, appRefreshToken, {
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

    static async delete(jwt: string, id: string): Promise<IResultObject<null>> {
        try {
            const response = await AppRefreshTokenService.httpClient.delete<null>(`/${id}`, {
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
