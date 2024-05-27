"use client"

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import LocationService from "@/services/LocationService";
import { AppContext } from "@/state/AppContext";
import { useContext } from "react";

export default function DeleteLocation({ params }: { params: { id: string } }) {
    const router = useRouter();
    const [location, setLocation] = useState(null);
    const [isDeleted, setIsDeleted] = useState(false);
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

    const handleDelete = async () => {
        const response = await LocationService.delete(userInfo!.jwt, params.id);
        if (response.data) {
            setIsDeleted(true);
            router.push("/poker/locations");
        }
    };

    if (isDeleted) return <h1>Location Deleted</h1>;

    if (!location) return <h1>Loading...</h1>;

    return (
        <div>
            <h1>Delete Location</h1>
            <div>
                <h3>Name: {location.name}</h3>
                <h3>Address: {location.address}</h3>
            </div>
            <button onClick={handleDelete}>Confirm Delete</button>
            <button onClick={() => router.push(`/poker/locations`)}>Cancel</button>
        </div>
    );
}
