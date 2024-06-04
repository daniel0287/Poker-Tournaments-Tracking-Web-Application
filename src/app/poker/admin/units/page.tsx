"use client"

import { IUnit } from "@/domain/IUnit";
import UnitService from "@/services/UnitService";
import { AppContext } from "@/state/AppContext";
import { useContext, useEffect, useState } from "react";
import Link from 'next/link';


export default function Units() {
    const [isLoading, setIsLoading] = useState(true);
    const [units, setUnits] = useState<IUnit[]>([]);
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
                const response = await UnitService.getAll(storedJwt);
                if (response.data) {
                    setUnits(response.data);
                } else {
                    console.error("Failed to load tables:", response.errors);
                    setError("Failed to load tables.");
                }
            } else {
                setError("No JWT found. Please log in.");
            }
        } catch (error) {
            console.error("Failed to load prizes:", error);
            setError("An unexpected error occurred while loading prizes.");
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
            const response = await UnitService.delete(storedJwt, id);
            if (!response.errors) {
                setUnits(units.filter(unit => unit.id !== id));
            } else {
                console.error("Failed to delete unit:", response.errors);
                setError("Failed to delete unit.");
            }
        }
    };

    if (isLoading) return (<h1>Loading Prizes...</h1>);
    if (error) return (<h1>{error}</h1>);

    return (
        <>
            <h1>Units</h1>

            <p>
                <a href="/poker/units/create">Create New</a>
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
                                <Link href={`/poker/units/details?page=${item.id}`}>Details</Link> | 
                                <Link href={`/poker/units/edit?page=${item.id}`}>Edit</Link> | 
                                <Link href={`/poker/units/delete?page=${item.id}`}>Delete</Link> | 
                            </td>
                        </tr>

                    )}
                </tbody>
            </table>
        </>
    );
}