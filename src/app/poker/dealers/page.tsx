"use client"

import { IDealer } from "@/domain/IDealer";
import DealerService from "@/services/DealerService";
import { AppContext } from "@/state/AppContext";
import { useContext, useEffect, useState } from "react";

export default function Dealers() {
    const [isLoading, setIsLoading] = useState(true);
    const [dealers, setDealers] = useState<IDealer[]>([]);
    const { userInfo, setUserInfo } = useContext(AppContext)!;

    const loadData = async () => {
        const response = await DealerService.getAll(userInfo!.jwt);

        if (response.data) {
            setDealers(response.data);
        }

        setIsLoading(false);
    };

    useEffect(() => { loadData() }, []);

    if (isLoading) return (<h1>Categories - LOADING</h1>);

    return (
        <>
            <h1>Dealers</h1>

            <p>
                <a href="/Admin/Dealer/Create">Create New</a>
            </p>
            <table className="table">
                <thead>
                    <tr>
                        <th>
                            TournamentId
                        </th>
                        <th>
                            Username
                        </th>
                        <th>
                            CreatedBy
                        </th>
                        <th>
                            CreatedAt
                        </th>
                        <th>
                            UpdatedBy
                        </th>
                        <th>
                            UpdatedAt
                        </th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    {dealers.map( (item) =>
                        <tr key={item.id}>
                            <td>
                                {item.tournamentId}
                            </td>
                            <td>
                                {item.username}
                            </td>
                            <td>
                            </td>
                        </tr>

                    )}
                </tbody>
            </table>
        </>
    );
}