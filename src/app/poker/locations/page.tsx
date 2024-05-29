"use client"

import { ILocation } from "@/domain/ILocation";
import LocationService from "@/services/LocationService";
import { AppContext } from "@/state/AppContext";
import { useContext, useEffect, useState } from "react";

export default function Locations() {
    const [isLoading, setIsLoading] = useState(true);
    const [locations, setLocations] = useState<ILocation[]>([]);
    const { userInfo, setUserInfo } = useContext(AppContext)!;

    const loadData = async () => {
        const response = await LocationService.getAll(userInfo!.jwt);

        if (response.data) {
            setLocations(response.data);
        }

        setIsLoading(false);
    };

    useEffect(() => { loadData() }, []);

    if (isLoading) return (<h1>Locations - LOADING</h1>);

    return (
        <>
            <h1>Locations</h1>

            <p>
                <a href="/poker/locations/create">Create New</a>
            </p>
            <table className="table">
                <thead>
                    <tr>
                        <th>
                            Address
                        </th>
                        <th>
                            Host
                        </th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    {locations.map( (item) =>
                        <tr key={item.id}>
                            <td>
                                {item.address}
                            </td>
                            <td>
                                {item.appUserId}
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