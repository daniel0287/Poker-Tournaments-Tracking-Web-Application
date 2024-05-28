import { HttpStatusCode } from "axios";

export interface IRestApiErrorResponse {
    status: HttpStatusCode;
    error: string;
}
