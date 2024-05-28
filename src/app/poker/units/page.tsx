"use client"

import { IUnit } from "@/domain/IUnit";
import UnitService from "@/services/UnitService";
import { AppContext } from "@/state/AppContext";
import { useContext, useEffect, useState } from "react";

export default function Units() {
    const [isLoading, setIsLoading] = useState(true);
    const [units, setUnits] = useState<IUnit[]>([]);
    const { userInfo, setUserInfo } = useContext(AppContext)!;

    const loadData = async () => {
        const response = await UnitService.getAll(userInfo!.jwt);

        if (response.data) {
            setUnits(response.data);
        }

        setIsLoading(false);
    };

    useEffect(() => { loadData() }, []);

    if (isLoading) return (<h1>Units - LOADING</h1>);

    return (
        <>
            <h1>Units</h1>

            <p>
                <a href="/Admin/Unit/Create">Create New</a>
            </p>
            <table className="table">
                <thead>
                    <tr>
                        <th>
                            Name
                        </th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    {units.map( (item) =>
                        <tr key={item.id}>
                            <td>
                                {item.name}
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