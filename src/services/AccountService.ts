import axios from "axios";

export default class AccountService{
    private constructor(){

    }

    private static httpClient = axios.create({
        baseURL: 'https://',
    });

    static async login(email: string, pwd: string) : Promise<> {
        const loginData = {
            email: email,
            password: pwd
        }
        try {
        AccountService.httpClient.post("login", loginData);
        } catch (error) {

        }
    }

}