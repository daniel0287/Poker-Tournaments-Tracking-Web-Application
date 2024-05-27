"use client"

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import LocationService from "@/services/LocationService";
import { AppContext } from "@/state/AppContext";
import { useContext } from "react";

export default function LocationDetails({ params }: { params: { id: string } }) {
    const router = useRouter();
    const [location, setLocation] = useState(null);
    const { userInfo } = useContext(AppContext)!;

    useEffect(() => {
        const loadLocation = async () => {
            const response = await LocationService.getById(userInfo!.jwt, params.id);
            if (response.data) {
                setLocation(response.data);
            }
        };
        loadLocation();
    }, [params.id, userInfo]);

    if (!location) return <h1>Loading...</h1>;

    return (
        <div>
            <h1>Location Details</h1>
            <div>
                <h3>Name: {location.name}</h3>
                <h3>Address: {location.address}</h3>
            </div>
            <button onClick={() => router.push(`/poker/locations/edit/${location.id}`)}>Edit</button>
        </div>
    );
}
