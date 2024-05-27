import { IAppUser } from "@/domain/identity/IAppUser";
import axios from "axios";
import { IResultObject } from "./IResultObject";

export default class AccountService{
    private constructor(){}

    private static httpClient = axios.create({
        baseURL: 'http://localhost:5001/api/v1/identity/Account/',
    });

    static async login(email: string, pwd: string) : Promise<IResultObject<IAppUser>> {
        const loginData = {
            email: email,
            password: pwd
        }
        try {
            const response = await AccountService.httpClient.post<IAppUser>("login", loginData, {
                headers: {
                    "Content-Type": "application/json"
                }
            }
            )
            if (response.status < 300) {
                return {
                    data: response.data
                }
            }
            return {
                errors: [response.status.toString() + " " + response.statusText]
            }
        } catch (error: any) {
            return {
                errors: [JSON.stringify(error)]
            };
        }
    }

}