"use client"

import { ILocation } from "@/domain/ILocation";
import LocationService from "@/services/LocationService";
import { AppContext } from "@/state/AppContext";
import { useContext, useEffect, useState } from "react";

export default function Locations() {
    const [isLoading, setIsLoading] = useState(true);
    const [locations, setLocations] = useState<ILocation[]>([]);
    const { userInfo } = useContext(AppContext)!;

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
                        <th>ID</th>
                        <th>Name</th>
                        <th>Address</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    {locations.map(item =>
                        <tr key={item.id}>
                            <td>{item.id}</td>
                            <td>{item.name}</td>
                            <td>{item.address}</td>
                            <td>
                                <a href={`/poker/locations/edit/${item.id}`}>Edit</a> | 
                                <a href={`/poker/locations/delete/${item.id}`}>Delete</a>
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </>
    );
}
