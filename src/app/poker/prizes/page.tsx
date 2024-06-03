"use client"

import { IPrize } from "@/domain/IPrize";
import PrizeService from "@/services/PrizeService";
import { AppContext } from "@/state/AppContext";
import { useContext, useEffect, useState } from "react";
import Link from 'next/link';


export default function Prizes() {
    const [isLoading, setIsLoading] = useState(true);
    const [prizes, setPrizes] = useState<IPrize[]>([]);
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
                const response = await PrizeService.getAll(storedJwt);
                if (response.data) {
                    setPrizes(response.data);
                } else {
                    console.error("Failed to load prizes:", response.errors);
                    setError("Failed to load prizes.");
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
            const response = await PrizeService.delete(storedJwt, id);
            if (!response.errors) {
                setPrizes(prizes.filter(prize => prize.id !== id));
            } else {
                console.error("Failed to delete prize:", response.errors);
                setError("Failed to delete prize.");
            }
        }
    };

    if (isLoading) return (<h1>Loading Prizes...</h1>);
    if (error) return (<h1>{error}</h1>);

    return (
        <>
            <h1>Prizes</h1>

            <p>
                <a href="/poker/prizes/create">Create New</a>
            </p>
            <table className="table">
                <thead>
                    <tr>
                        <th>
                            Name
                        </th>
                        <th>
                            Placement
                        </th>
                        <th>
                            Unit
                        </th>
                        <th>
                            Type
                        </th>
                        <th>
                            Amount
                        </th>
                        <th>
                            Description
                        </th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    {prizes.map( (item) =>
                        <tr key={item.id}>
                            <td>
                                {item.name}
                            </td>
                            <td>
                                {item.placement?.number}
                            </td>
                            <td>
                                {item.unitId}
                            </td>
                            <td>
                                {item.type}
                            </td>
                            <td>
                                {item.amount}
                            </td>
                            <td>
                                {item.description}
                            </td>
                            <td>
                                <Link href={`/poker/prizes/details?page=${item.id}`}>Details</Link> | 
                                <Link href={`/poker/prizes/edit?page=${item.id}`}>Edit</Link> | 
                                <Link href={`/poker/prizes/delete?page=${item.id}`}>Delete</Link> | 
                            </td>
                        </tr>

                    )}
                </tbody>
            </table>
        </>
    );
}