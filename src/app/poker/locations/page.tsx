"use client";

import { ILocation } from "@/domain/ILocation";
import LocationService from "@/services/LocationService";
import { AppContext } from "@/state/AppContext";
import { useContext, useEffect, useState } from "react";
import Link from 'next/link';

export default function Locations() {
    const [isLoading, setIsLoading] = useState(true);
    const [locations, setLocations] = useState<ILocation[]>([]);
    const [error, setError] = useState<string | null>(null);
    const context = useContext(AppContext);

    if (!context) {
        throw new Error('AppContext must be used within an AppState provider');
    }

    const { userInfo } = context;

    const loadData = async () => {
        try {
            const storedJwt = localStorage.getItem('jwt');
            if (storedJwt) {
                const response = await LocationService.getAll(storedJwt);
                if (response.data) {
                    setLocations(response.data);
                } else {
                    console.error("Failed to load locations:", response.errors);
                    setError("Failed to load locations.");
                }
            } else {
                setError("No JWT found. Please log in.");
            }
        } catch (error) {
            console.error("Failed to load locations:", error);
            setError("An unexpected error occurred while loading locations.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (userInfo) {
            loadData();
        }
    }, [userInfo]);

    const handleDelete = async (id: string) => {
        const storedJwt = localStorage.getItem('jwt');
        if (storedJwt) {
            const response = await LocationService.delete(storedJwt, id);
            if (!response.errors) {
                setLocations(locations.filter(location => location.id !== id));
            } else {
                console.error("Failed to delete location:", response.errors);
                setError("Failed to delete location.");
            }
        }
    };

    if (isLoading) return (<h1>Loading Locations...</h1>);
    if (error) return (<h1>{error}</h1>);

    return (
        <>
            <h1>Locations</h1>
            <p>
                <a href="/poker/locations/create">Create New</a>
            </p>
            <table className="table">
                <thead>
                    <tr>
                        <th>Address</th>
                        <th>Host</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    {locations.map((item) => (
                        <tr key={item.id}>
                            <td>{item.address}</td>
                            <td>{item.appUserId}</td>
                            <td>
                                <Link href={`/poker/locations/details?page=${item.id}`}>Details</Link> | 
                                <Link href={`/poker/locations/edit?page=${item.id}`}>Edit</Link> | 
                                <Link href={`/poker/locations/delete?page=${item.id}`}>Delete</Link> | 
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </>
    );
}
