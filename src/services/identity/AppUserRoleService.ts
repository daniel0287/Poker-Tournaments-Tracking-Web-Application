import { IAppUserRole } from "@/domain/identity/IAppUserRole";
import axios from "axios";
import { IResultObject } from "../IResultObject";


export default class AppUserRoleService {
    private constructor() {}

    private static httpClient = axios.create({
        baseURL: 'http://localhost:5001/api/v1/AppUserRoles',
    });

    static async getAll(jwt: string): Promise<IResultObject<IAppUserRole[]>> {
        try {
            const response = await AppUserRoleService.httpClient.get<IAppUserRole[]>("", {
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

    static async create(jwt: string, appUserRole: IAppUserRole): Promise<IResultObject<IAppUserRole>> {
        try {
            const response = await AppUserRoleService.httpClient.post<IAppUserRole>("", appUserRole, {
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

    static async update(jwt: string, id: string, appUserRole: IAppUserRole): Promise<IResultObject<IAppUserRole>> {
        try {
            const response = await AppUserRoleService.httpClient.put<IAppUserRole>(`/${id}`, appUserRole, {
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
            const response = await AppUserRoleService.httpClient.delete<null>(`/${id}`, {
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
