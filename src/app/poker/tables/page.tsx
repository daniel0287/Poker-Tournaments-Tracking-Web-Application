"use client"

import { ITable } from "@/domain/ITable";
import TableService from "@/services/TableService";
import { AppContext } from "@/state/AppContext";
import { useContext, useEffect, useState } from "react";

export default function Tables() {
    const [isLoading, setIsLoading] = useState(true);
    const [tables, setTables] = useState<ITable[]>([]);
    const { userInfo, setUserInfo } = useContext(AppContext)!;

    const loadData = async () => {
        const response = await TableService.getAll(userInfo!.jwt);

        if (response.data) {
            setTables(response.data);
        }

        setIsLoading(false);
    };

    useEffect(() => { loadData() }, []);

    if (isLoading) return (<h1>Tables - LOADING</h1>);

    return (
        <>
            <h1>Tables</h1>

            <p>
                <a href="/Admin/Table/Create">Create New</a>
            </p>
            <table className="table">
                <thead>
                    <tr>
                        <th>
                            Table Number
                        </th>
                        <th>
                            Tournament Title
                        </th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    {tables.map( (item) =>
                        <tr key={item.id}>
                            <td>
                                {item.number}
                            </td>
                            <td>
                                {item.tournamentId}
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