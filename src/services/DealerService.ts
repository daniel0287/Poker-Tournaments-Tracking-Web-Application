import axios from "axios";
import { IResultObject } from "./IResultObject";
import { IDealer } from "@/domain/IDealer";

export default class DealerService {
    private constructor() {}

    private static httpClient = axios.create({
        baseURL: 'http://localhost:5001/api/v1/Dealers',
    });

    static async getAll(jwt: string): Promise<IResultObject<IDealer[]>> {
        try {
            const response = await DealerService.httpClient.get<IDealer[]>("", {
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

    static async getById(jwt: string, id: string): Promise<IResultObject<IDealer>> {
        try {
            const response = await DealerService.httpClient.get<IDealer>(`/${id}`, {
                headers: {
                    "Authorization": "Bearer " + jwt
                }
            });
            if (response.status < 300) {
                return { data: response.data };
            }
            return { errors: [response.status.toString() + " " + response.statusText] };
        } catch (error: any) {
            return { errors: [error.response?.data?.message || error.message || JSON.stringify(error)] };
        }
    }

    static async create(jwt: string, dealer: IDealer): Promise<IResultObject<IDealer>> {
        try {
            const response = await DealerService.httpClient.post<IDealer>("", dealer, {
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
                errors: [error.response?.data?.message || error.message || JSON.stringify(error)]
            };
        }
    }

    static async update(jwt: string, id: string, dealer: IDealer): Promise<IResultObject<IDealer>> {
        try {
            const response = await DealerService.httpClient.put<IDealer>(`/${id}`, dealer, {
                headers: {
                    "Authorization": "Bearer " + jwt,
                    "Content-Type": "application/json"
                }
            });
            console.log("Update response:", response);  // Log the response for debugging
            if (response.status === 204) {
                return {
                    data: dealer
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
            const response = await DealerService.httpClient.delete<null>(`/${id}`, {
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
                errors: [error.response?.data?.message || error.message || JSON.stringify(error)]
            };
        }
    }
}
