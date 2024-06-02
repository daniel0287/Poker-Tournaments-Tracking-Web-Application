"use client"

import { useState, useEffect, useContext } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AppContext } from "@/state/AppContext";
import TableService from "@/services/TableService";
import { ITable } from "@/domain/ITable";

export default function EditTable() {
    const [table, setTable] = useState<ITable | null>(null);
    const [error, setError] = useState<string | null>(null);
    const context = useContext(AppContext);
    const router = useRouter();
    const searchParams = useSearchParams();
    const id = searchParams.get('page');

    useEffect(() => {
        if (id) {
            const loadTable = async () => {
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
            loadTable();
        }
    }, [id]);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (table && id) {
            const storedJwt = localStorage.getItem('jwt');
            if (storedJwt) {
                try {
                    const response = await TableService.update(storedJwt, id, table);
                    console.log("Response from update:", response);  // Log the response for debugging
                    if (response.data) {
                        router.push('/poker/tables');
                    } else {
                        console.error("Failed update response:", response);  // Log the failed response
                        setError(`Failed to update table: ${response.errors?.join(", ")}`);
                    }
                } catch (err) {
                    console.error("Error updating table data: ", err);
                    setError("An error occurred while updating table data.");
                }
            } else {
                setError("No JWT found. Please log in.");
            }
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setTable((prevTable) => (prevTable ? { ...prevTable, [name]: value } : null));
    };

    if (error) {
        return <div>{error}</div>;
    }

    if (!table) {
        return <div>Loading...</div>;
    }

    return (
        <div>
            <h1>Edit Table</h1>
            <form onSubmit={handleSubmit}>
                <div>
                    <label>Table Number</label>
                    <input 
                        type="number" 
                        name="number" 
                        value={table.number} 
                        onChange={handleChange} 
                    />
                </div>
                <div>
                    <label>Tournament ID</label>
                    <input 
                        type="text" 
                        name="tournamentId" 
                        value={table.tournamentId} 
                        onChange={handleChange} 
                    />
                </div>
                <button type="submit">Save</button>
            </form>
        </div>
    );
}
