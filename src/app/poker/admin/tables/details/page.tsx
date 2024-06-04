"use client";

import { useState, useEffect, useContext } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import TableService from "@/services/TableService";
import { ITable } from "@/domain/ITable";
import { AppContext } from "@/state/AppContext";
import Link from 'next/link';

export default function TableDetailsPage() {
    const [table, setTable] = useState<ITable | null>(null);
    const [error, setError] = useState<string | null>(null);
    const context = useContext(AppContext);
    const searchParams = useSearchParams();
    const id = searchParams.get('page');

    useEffect(() => {
        if (id) {
            const fetchTable = async () => {
                const storedJwt = localStorage.getItem('jwt');
                if (storedJwt) {
                    try {
                        const response = await TableService.getById(storedJwt, id);
                        if (response.data) {
                            setTable(response.data);
                        } else {
                            setError("Failed to load table.");
                        }
                    } catch (err) {
                        console.error("Error fetching table data: ", err);
                        setError("An error occurred while fetching table data.");
                    }
                } else {
                    setError("No JWT found. Please log in.");
                }
            };
            fetchTable();
        }
    }, [id]);

    if (error) {
        return <div>{error}</div>;
    }

    if (!table) {
        return <div>Loading...</div>;
    }

    return (
        <div className="container">
            <main role="main" className="pb-3">
                <h1>Details</h1>
                <div>
                    <h4>Table</h4>
                    <hr />
                    <dl className="row">
                        <dt className="col-sm-2">TournamentId</dt>
                        <dd className="col-sm-10">{table.tournamentId}</dd>
                        <dt className="col-sm-2">Table Number</dt>
                        <dd className="col-sm-10">{table.number}</dd>
                        <dt className="col-sm-2">Dealers</dt>
                        <dd className="col-sm-10">
                            {table.dealers?.map(dealer => (
                                <div key={dealer.id}>{dealer.username}</div>
                            ))}
                        </dd>
                    </dl>
                </div>
                <div>
                    <Link href={`/poker/tables/edit?page=${table.id}`}>Edit</Link> |
                    <Link href="/poker/tables">Back to List</Link>
                </div>
            </main>
        </div>
    );
}
