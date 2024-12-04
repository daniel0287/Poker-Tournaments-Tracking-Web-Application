import axios from "axios";
import { IResultObject } from "./IResultObject";
import { IBlindLevel } from "@/domain/IBlindLevel";

export class BlindLevelService {
    private constructor() {}

    private static httpClient = axios.create({
        baseURL: 'http://localhost:5001/api/v1/BlindLevels',
    });

    static async getSchedule(jwt: string, tournamentId: string): Promise<IResultObject<IBlindLevel[]>> {
        try {
            const response = await this.httpClient.get<IBlindLevel[]>(
                `/tournament/${tournamentId}/schedule`,
                { headers: { "Authorization": "Bearer " + jwt } }
            );
            
            if (response.status < 300) {
                return { data: response.data };
            }
            return { errors: [response.status.toString() + " " + response.statusText] };
        } catch (error: any) {
            return { errors: [error.response?.data?.message || error.message || JSON.stringify(error)] };
        }
    }

    static async getCurrentLevel(jwt: string, tournamentId: string): Promise<IResultObject<IBlindLevel>> {
        try {
            const response = await this.httpClient.get<IBlindLevel>(
                `tournament/${tournamentId}/current`,
                { headers: { "Authorization": "Bearer " + jwt } }
            );
            
            if (response.status < 300) {
                return { data: response.data };
            }
            return { errors: [response.status.toString() + " " + response.statusText] };
        } catch (error: any) {
            return { errors: [error.response?.data?.message || error.message || JSON.stringify(error)] };
        }
    }

    static async getById(jwt: string, id: string): Promise<IResultObject<IBlindLevel>> {
        try {
            const response = await this.httpClient.get<IBlindLevel>(
                `/${id}`,
                { headers: { "Authorization": "Bearer " + jwt } }
            );
            
            if (response.status < 300) {
                return { data: response.data };
            }
            return { errors: [response.status.toString() + " " + response.statusText] };
        } catch (error: any) {
            return { errors: [error.response?.data?.message || error.message || JSON.stringify(error)] };
        }
    }

    static async create(jwt: string, blindLevel: Omit<IBlindLevel, 'id'>): Promise<IResultObject<IBlindLevel>> {
        try {
            const response = await this.httpClient.post<IBlindLevel>(
                "",
                blindLevel,
                { 
                    headers: { 
                        "Authorization": "Bearer " + jwt,
                        "Content-Type": "application/json"
                    } 
                }
            );
            
            if (response.status < 300) {
                return { data: response.data };
            }
            return { errors: [response.status.toString() + " " + response.statusText] };    
        } catch (error: any) {
            return { errors: [error.response?.data?.message || error.message || JSON.stringify(error)] };
        }
    }

    static async update(jwt: string, id: string, blindLevel: IBlindLevel): Promise<IResultObject<IBlindLevel>> {
        try {
            const response = await this.httpClient.put<IBlindLevel>(
                `/${id}`,
                blindLevel,
                { 
                    headers: { 
                        "Authorization": "Bearer " + jwt,
                        "Content-Type": "application/json"
                    } 
                }
            );
            
            if (response.status === 204) {
                return { data: blindLevel };
            } else if (response.status < 300) {
                return { data: response.data };
            }
            return { errors: [response.status.toString() + " " + response.statusText] };
        } catch (error: any) {
            return { errors: [error.response?.data?.message || error.message || JSON.stringify(error)] };
        }
    }

    static async delete(jwt: string, id: string): Promise<IResultObject<null>> {
        try {
            const response = await this.httpClient.delete(
                `/${id}`,
                { headers: { "Authorization": "Bearer " + jwt } }
            );
            
            if (response.status < 300) {
                return { data: null };
            }
            return { errors: [response.status.toString() + " " + response.statusText] };
        } catch (error: any) {
            return { errors: [error.response?.data?.message || error.message || JSON.stringify(error)] };
        }
    }
}