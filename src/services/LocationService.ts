import axios from "axios";
import { IResultObject } from "./IResultObject";
import { ILocation } from "@/domain/ILocation";
import { ICreateLocationDto } from "@/domain/dto/ICreateLocationDto";

export default class LocationService {
    private constructor() {}

    private static httpClient = axios.create({
        baseURL: 'http://localhost:5001/api/v1/Locations',
    });

    static async getAll(jwt: string): Promise<IResultObject<ILocation[]>> {
        try {
            const response = await LocationService.httpClient.get<ILocation[]>("", {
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

    static async getById(jwt: string, id: string): Promise<IResultObject<ILocation>> {
        try {
            const response = await LocationService.httpClient.get<ILocation>(`/${id}`, {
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

    static async create(jwt: string, location: ICreateLocationDto): Promise<IResultObject<ILocation>> {
        try {
            const response = await LocationService.httpClient.post<ILocation>("", location, {
                headers: {
                    "Authorization": "Bearer " + jwt,
                    "Content-Type": "application/json"
                }
            });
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

    static async update(jwt: string, location: ILocation): Promise<IResultObject<ILocation>> {
        try {
            const response = await LocationService.httpClient.put<ILocation>(`/${location.id}`, location, {
                headers: {
                    "Authorization": "Bearer " + jwt
                }
            });
            console.log("Update response:", response);
            if (response.status === 204) {
                return {
                    data: location
                };
            } else if (response.status < 300) {
                return {
                    data: response.data
                };
            }
            return { errors: [response.status.toString() + " " + response.statusText] };
        } catch (error: any) {
            return { errors: [error.response?.data?.message || error.message || JSON.stringify(error)] };
        }
    }

    static async delete(jwt: string, id: string): Promise<IResultObject<ILocation>> {
        try {
            const response = await LocationService.httpClient.delete<ILocation>(`/${id}`, {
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
}
