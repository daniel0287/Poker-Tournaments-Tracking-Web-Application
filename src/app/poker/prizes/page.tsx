"use client"

import { IPrize } from "@/domain/IPrize";
import PrizeService from "@/services/PrizeService";
import { AppContext } from "@/state/AppContext";
import { useContext, useEffect, useState } from "react";

export default function Prizes() {
    const [isLoading, setIsLoading] = useState(true);
    const [prizes, setPrizes] = useState<IPrize[]>([]);
    const { userInfo, setUserInfo } = useContext(AppContext)!;

    const loadData = async () => {
        const response = await PrizeService.getAll(userInfo!.jwt);

        if (response.data) {
            setPrizes(response.data);
        }

        setIsLoading(false);
    };

    useEffect(() => { loadData() }, []);

    if (isLoading) return (<h1>Prizes - LOADING</h1>);

    return (
        <>
            <h1>Prizes</h1>

            <p>
                <a href="/Admin/Prize/Create">Create New</a>
            </p>
            <table className="table">
                <thead>
                    <tr>
                        <th>
                            Name
                        </th>
                        <th>
                            Placement
                        </th>
                        <th>
                            Unit
                        </th>
                        <th>
                            Type
                        </th>
                        <th>
                            Amount
                        </th>
                        <th>
                            Description
                        </th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    {prizes.map( (item) =>
                        <tr key={item.id}>
                            <td>
                                {item.name}
                            </td>
                            <td>
                                {item.placement?.number}
                            </td>
                            <td>
                                {item.unitId}
                            </td>
                            <td>
                                {item.type}
                            </td>
                            <td>
                                {item.amount}
                            </td>
                            <td>
                                {item.description}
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