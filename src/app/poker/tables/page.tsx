"use client"

import { ITable } from "@/domain/ITable";
import TableService from "@/services/TableService";
import { AppContext } from "@/state/AppContext";
import { useContext, useEffect, useState } from "react";
import Link from 'next/link';


export default function Tables() {
    const [isLoading, setIsLoading] = useState(true);
    const [tables, setTables] = useState<ITable[]>([]);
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
                const response = await TableService.getAll(storedJwt);
                if (response.data) {
                    setTables(response.data);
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
            const response = await TableService.delete(storedJwt, id);
            if (!response.errors) {
                setTables(tables.filter(table => table.id !== id));
            } else {
                console.error("Failed to delete table:", response.errors);
                setError("Failed to delete table.");
            }
        }
    };

    if (isLoading) return (<h1>Loading Prizes...</h1>);
    if (error) return (<h1>{error}</h1>);

    return (
        <>
            <h1>Tables</h1>

            <p>
                <a href="/poker/tables/create">Create New</a>
            </p>
            <table className="table">
                <thead>
                    <tr>
                        <th>
                            Table Number
                        </th>
                        <th>
                            Tournament Title
                        </th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    {tables.map( (item) =>
                        <tr key={item.id}>
                            <td>
                                {item.number}
                            </td>
                            <td>
                                {item.tournamentId}
                            </td>
                            <td>
                                <Link href={`/poker/tables/details?page=${item.id}`}>Details</Link> | 
                                <Link href={`/poker/tables/edit?page=${item.id}`}>Edit</Link> | 
                                <Link href={`/poker/tables/delete?page=${item.id}`}>Delete</Link> | 
                            </td>
                        </tr>

                    )}
                </tbody>
            </table>
        </>
    );
}