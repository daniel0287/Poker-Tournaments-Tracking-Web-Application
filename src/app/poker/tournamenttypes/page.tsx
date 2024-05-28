"use client"

import { ITournamentType } from "@/domain/ITournamentType";
import TournamentTypeService from "@/services/TournamentTypeService";
import { AppContext } from "@/state/AppContext";
import { useContext, useEffect, useState } from "react";

export default function TournamentTypes() {
    const [isLoading, setIsLoading] = useState(true);
    const [tournamentTypes, setTournamentTypes] = useState<ITournamentType[]>([]);
    const { userInfo, setUserInfo } = useContext(AppContext)!;

    const loadData = async () => {
        const response = await TournamentTypeService.getAll(userInfo!.jwt);

        if (response.data) {
            setTournamentTypes(response.data);
        }

        setIsLoading(false);
    };

    useEffect(() => { loadData() }, []);

    if (isLoading) return (<h1>Tournament Types - LOADING</h1>);

    return (
        <>
            <h1>Tournament Types</h1>

            <p>
                <a href="/Admin/TournamentType/Create">Create New</a>
            </p>
            <table className="table">
                <thead>
                    <tr>
                        <th>
                            Name
                        </th>
                        <th>
                            PlayersPerTable
                        </th>
                        <th>
                            LevelLength
                        </th>
                        <th>
                            BBAnte
                        </th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    {tournamentTypes.map( (item) =>
                        <tr key={item.id}>
                            <td>
                                {item.name}
                            </td>
                            <td>
                                {item.playersPerTable}
                            </td>
                            <td>
                                {item.levelLength}
                            </td>
                            <td>
                                {item.bbAnte}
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