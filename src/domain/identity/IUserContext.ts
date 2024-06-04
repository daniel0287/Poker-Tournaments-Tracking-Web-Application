import { IUserInfo } from "@/domain/identity/IUserInfo";

export interface IUserContext {
    userInfo: IUserInfo | null;
    setUserInfo: (userInfo: IUserInfo | null) => void;
    userRole: string | null;
    setUserRole: (role: string | null) => void;
}
