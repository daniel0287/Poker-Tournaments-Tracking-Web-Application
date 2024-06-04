"use client";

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
                    console.log("Tables data:", response.data); // Add this log
                    setTables(response.data);
                } else {
                    console.error("Failed to load tables:", response.errors);
                    setError("Failed to load tables.");
                }
            } else {
                setError("No JWT found. Please log in.");
            }
        } catch (error) {
            console.error("Failed to load tables:", error);
            setError("An unexpected error occurred while loading tables.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (userInfo) {
            loadData();
        }
    }, [userInfo]);

    if (isLoading) return (<h1>Loading Tables...</h1>);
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
                        <th>Table Number</th>
                        <th>Tournament Name</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {tables.map(table => (
                        <tr key={table.id}>
                            <td>{table.number}</td>
                            <td>{table.tournament ? table.tournament.title : 'N/A'}</td>  {/* Displaying tournament name */}
                            <td>
                                <Link href={`/poker/tables/edit/${table.id}`}>Edit</Link> | <Link href={`/poker/tables/details/${table.id}`}>Details</Link> | <Link href={`/poker/tables/delete/${table.id}`}>Delete</Link>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </>
    );
}
