import { IUserInfo } from "@/state/AppContext";
import axios from "axios";
import { IResultObject } from "./IResultObject";
import { IDealer } from "@/domain/IDealer";

export default class DealerService{
    private constructor(){

    }

    private static httpClient = axios.create({
        baseURL: 'http://localhost:5001/api/v1/Dealers',
    });

    static async getAll(jwt: string): Promise<IResultObject<IDealer[]>>{
        try {
            const response = await DealerService.httpClient.get<IDealer[]>("", {
                headers: {
                    "Authorization": "Bearer " + jwt
                }
            })
            if (response.status < 300) {
                return {
                    data: response.data
                }
            }
            return {
                errors: [response.status.toString() + "" + response.statusText]
            }
        } catch (error: any) {
            return {
                errors: [JSON.stringify(error)]
            };
        }
    }

}