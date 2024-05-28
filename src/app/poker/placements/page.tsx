"use client"

import { IPlacement } from "@/domain/IPlacement";
import PlacementService from "@/services/PlacementService";
import { AppContext } from "@/state/AppContext";
import { useContext, useEffect, useState } from "react";

export default function Placements() {
    const [isLoading, setIsLoading] = useState(true);
    const [placements, setPlacements] = useState<IPlacement[]>([]);
    const { userInfo, setUserInfo } = useContext(AppContext)!;

    const loadData = async () => {
        const response = await PlacementService.getAll(userInfo!.jwt);

        if (response.data) {
            setPlacements(response.data);
        }

        setIsLoading(false);
    };

    useEffect(() => { loadData() }, []);

    if (isLoading) return (<h1>Placements - LOADING</h1>);

    return (
        <>
            <h1>Placements</h1>

            <p>
                <a href="/Admin/Placement/Create">Create New</a>
            </p>
            <table className="table">
                <thead>
                    <tr>
                        <th>
                            Placement
                        </th>
                        <th>
                            Tournament
                        </th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    {placements.map( (item) =>
                        <tr key={item.id}>
                            <td>
                                {item.number}
                            </td>
                            <td>
                                {item.tournament?.title}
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