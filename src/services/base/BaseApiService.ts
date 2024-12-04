// services/base/BaseApiService.ts
import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { IResultObject } from '../IResultObject';
import { IRestApiErrorResponse } from '@/domain/IRestApiErrorResponse';
import { API_CONFIG } from '@/config/api.config';

export abstract class BaseApiService {
    protected static httpClient: AxiosInstance;

    protected constructor(endpoint: string) {
        BaseApiService.httpClient = axios.create({
            baseURL: `${API_CONFIG.baseUrl}/api/${API_CONFIG.version}/${endpoint}`,
            headers: {
                "Content-Type": "application/json"
            }
        });
    }

    protected static getAuthHeaders(jwt: string) {
        return {
            "Authorization": `Bearer ${jwt}`,
            "Content-Type": "application/json"
        };
    }

    protected static handleResponse<T>(response: AxiosResponse<T>): IResultObject<T> {
        if (response.status < 300) {
            return { data: response.data };
        }
        return {
            errors: [response.status.toString() + " " + response.statusText]
        };
    }

    protected static handleError<T>(error: unknown): IResultObject<T> {
        if (axios.isAxiosError(error)) {
            const errorResponse = error.response?.data as IRestApiErrorResponse;
            return {
                errors: [errorResponse?.error || "An unexpected error occurred."]
            };
        }
        return {
            errors: [error instanceof Error ? error.message : "An unknown error occurred."]
        };
    }
}