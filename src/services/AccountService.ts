import axios from "axios";
import { IResultObject } from "./IResultObject";
import { IJWTResponse } from "@/domain/identity/IJWTResponse";
import { ILogin } from "@/domain/identity/ILogin";
import { IRestApiErrorResponse } from "@/domain/IRestApiErrorResponse";

export default class AccountService {
    private constructor() {}

    private static httpClient = axios.create({
        baseURL: 'http://localhost:5001/api/v1/identity/Account/',
    });

    static async login(loginData: ILogin): Promise<IResultObject<IJWTResponse>> {
        try {
            const response = await AccountService.httpClient.post<IJWTResponse>("login", loginData, {
                headers: {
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
            if (axios.isAxiosError(error)) {
                const errorResponse = error.response?.data as IRestApiErrorResponse;
                return {
                    errors: [errorResponse.error || error.message]
                };
            } else {
                return {
                    errors: [JSON.stringify(error)]
                };
            }
        }
    }
}
