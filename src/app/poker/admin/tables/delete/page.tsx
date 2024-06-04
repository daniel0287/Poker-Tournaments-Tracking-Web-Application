"use client";

import { useState, useEffect, useContext } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import TableService from "@/services/TableService";
import { ITable } from "@/domain/ITable";
import { AppContext } from "@/state/AppContext";
import Link from 'next/link';

export default function DeleteTablePage() {
    const [table, setTable] = useState<ITable | null>(null);
    const [error, setError] = useState<string | null>(null);
    const context = useContext(AppContext);
    const router = useRouter();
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

    const handleDelete = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const storedJwt = localStorage.getItem('jwt');
        if (storedJwt && table) {
            try {
                const response = await TableService.delete(storedJwt, table.id);
                if (!response.errors) {
                    router.push('/poker/tables');
                } else {
                    console.error("Failed to delete table:", response.errors);
                    setError(`Failed to delete table: ${response.errors.join(", ")}`);
                }
            } catch (err) {
                console.error("Error deleting table: ", err);
                setError("An error occurred while deleting table.");
            }
        }
    };

    if (error) {
        return <div>{error}</div>;
    }

    if (!table) {
        return <div>Loading...</div>;
    }

    return (
        <div className="container">
            <main role="main" className="pb-3">
                <h1>Delete</h1>
                <h3>Are you sure you want to delete this?</h3>
                <div>
                    <h4>Table</h4>
                    <hr />
                    <dl className="row">
                        <dt className="col-sm-2">Table Number</dt>
                        <dd className="col-sm-10">{table.number}</dd>
                        <dt className="col-sm-2">Tournament ID</dt>
                        <dd className="col-sm-10">{table.tournamentId}</dd>
                    </dl>
                    <form onSubmit={handleDelete}>
                        <input type="hidden" name="Id" value={table.id} />
                        <button type="submit" className="btn btn-danger">Delete</button> |
                        <Link href="/poker/tables">Back to List</Link>
                        <input name="__RequestVerificationToken" type="hidden" value="CfDJ8PSEk8pDmzlCkrmpyr3d8XVPhMZvWIFeEfcz0csEJ8CwaVvcUawqxEUEDQrYhnTj6dR-SOEb7AIfUwsDBrxoLizcB8tUxyE-ys5h73sx_9b9r2CenxSjH2sT5JhIGOVuhMoly89VIpxEACzpUoeYV-RXEaJkr8XDQQYMKnWtN1AYCKQQEcUomAbBlhsqzOn6jQ" />
                    </form>
                </div>
            </main>
        </div>
    );
}
