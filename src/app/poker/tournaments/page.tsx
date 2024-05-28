"use client"

import { ITournament } from "@/domain/ITournament";
import TournamentService from "@/services/TournamentService";
import { AppContext } from "@/state/AppContext";
import { useContext, useEffect, useState } from "react";

export default function Tournaments() {
    const [isLoading, setIsLoading] = useState(true);
    const [tournaments, setTournaments] = useState<ITournament[]>([]);
    const { userInfo, setUserInfo } = useContext(AppContext)!;

    const loadData = async () => {
        const response = await TournamentService.getAll(userInfo!.jwt);

        if (response.data) {
            setTournaments(response.data);
        }

        setIsLoading(false);
    };

    useEffect(() => { loadData() }, []);

    if (isLoading) return (<h1>Tournaments - LOADING</h1>);

    return (
        <>
            <h1>Tournaments</h1>

            <p>
                <a href="/Admin/Tournament/Create">Create New</a>
            </p>
            <table className="table">
                <thead>
                    <tr>
                        <th>
                            Title
                        </th>
                        <th>
                            HostId
                        </th>
                        <th>
                            TournamentType
                        </th>
                        <th>
                            UserInTournamentsId
                        </th>
                        <th>
                            Location
                        </th>
                        <th>
                            Description
                        </th>
                        <th>
                            Date
                        </th>
                        <th>
                            LateReg
                        </th>
                        <th>
                            StartTime
                        </th>
                        <th>
                            EndTime
                        </th>
                        <th>
                            BuyIn
                        </th>
                        <th>
                            MaxPlayers
                        </th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    {tournaments.map( (item) =>
                        <tr key={item.id}>
                            <td>
                                {item.title}
                            </td>
                            <td>
                                {item.appUserId}
                            </td>
                            <td>
                                {item.tournamentType?.name}
                            </td>
                            <td>
                                {item.userInTournamentsId}
                            </td>
                            <td>
                                {item.location?.address}
                            </td>
                            <td>
                                {item.description}
                            </td>
                            <td>
                                {item.date}
                            </td>
                            <td>
                                {item.lateReg}
                            </td>
                            <td>
                                {item.startTime}
                            </td>
                            <td>
                                {item.endTime}
                            </td>
                            <td>
                                {item.buyIn}
                            </td>
                            <td>
                                {item.maxPlayers}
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