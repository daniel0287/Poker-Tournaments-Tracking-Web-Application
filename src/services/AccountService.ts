import axios, { AxiosError } from "axios";
import { IResultObject } from "./IResultObject";
import { IJWTResponse } from "@/domain/identity/IJWTResponse";
import { ILogin } from "@/domain/identity/ILogin";
import { IRestApiErrorResponse } from "@/domain/IRestApiErrorResponse";

// Base URL can be moved to a config file or environment variable for better manageability
const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:5001/api/v1/identity/Account/';

export default class AccountService {
    private constructor() {}

    private static httpClient = axios.create({
        baseURL: API_BASE_URL,
    });

    static async login(loginData: ILogin): Promise<IResultObject<IJWTResponse>> {
        try {
            const response = await AccountService.httpClient.post<IJWTResponse>("login", loginData, {
                headers: {
                    "Content-Type": "application/json"
                }
            });
            console.log('Login response:', response.data); // Add this log statement

            if (response.data) {
                localStorage.setItem('jwt', response.data.jwt);
                localStorage.setItem('userId', response.data.userId);
                localStorage.setItem('userRole', response.data.role);
            }

            return {
                data: response.data
            };
        } catch (error) {
            if (axios.isAxiosError(error)) {
                const errorResponse = error.response?.data as IRestApiErrorResponse;
                return {
                    errors: [errorResponse?.error || "An unexpected error occurred."]
                };
            } else {
                return {
                    errors: [error instanceof Error ? error.message : "An unknown error occurred."]
                };
            }
        }
    }

}
