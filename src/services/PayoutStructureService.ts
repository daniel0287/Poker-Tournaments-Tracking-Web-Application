import axios from "axios";
import { IResultObject } from "./IResultObject";
import { IPayoutStructure } from "@/domain/IPayoutStructure";

export default class PayoutStructureService {
    private constructor() {}

    private static httpClient = axios.create({
        baseURL: 'http://localhost:5001/api/v1/PayoutStructures',
    });

    static async getTournamentPayouts(jwt: string, tournamentId: string): Promise<IResultObject<IPayoutStructure[]>> {
        try {
            const response = await PayoutStructureService.httpClient.get<IPayoutStructure[]>(`/tournament/${tournamentId}`, {
                headers: {
                    "Authorization": "Bearer " + jwt
                }
            });
            if (response.status < 300) {
                return { data: response.data };
            }
            return { 
                data: null,
                errors: [response.status.toString() + " " + response.statusText] 
            };
        } catch (error: any) {
            return { 
                data: null,
                errors: [error.response?.data?.message || error.message || JSON.stringify(error)] 
            };
        }
    }

    static async getById(jwt: string, id: string): Promise<IResultObject<IPayoutStructure>> {
        try {
            const response = await PayoutStructureService.httpClient.get<IPayoutStructure>(`/${id}`, {
                headers: {
                    "Authorization": "Bearer " + jwt
                }
            });
            if (response.status < 300) {
                return { data: response.data };
            }
            return { 
                data: null,
                errors: [response.status.toString() + " " + response.statusText] 
            };
        } catch (error: any) {
            return { 
                data: null,
                errors: [error.response?.data?.message || error.message || JSON.stringify(error)] 
            };
        }
    }

    static async update(jwt: string, payoutStructure: IPayoutStructure): Promise<IResultObject<IPayoutStructure>> {
        try {
            const response = await PayoutStructureService.httpClient.put<IPayoutStructure>(
                `/${payoutStructure.id}`, 
                payoutStructure, 
                {
                    headers: {
                        "Authorization": "Bearer " + jwt
                    }
                }
            );
            if (response.status === 204) {
                return { data: payoutStructure };
            } else if (response.status < 300) {
                return { data: response.data };
            }
            return { 
                data: null,
                errors: [response.status.toString() + " " + response.statusText] 
            };
        } catch (error: any) {
            return { 
                data: null,
                errors: [error.response?.data?.message || error.message || JSON.stringify(error)] 
            };
        }
    }
}