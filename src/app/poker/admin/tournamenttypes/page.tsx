"use client"

import { ITournamentType } from "@/domain/ITournamentType";
import TournamentTypeService from "@/services/TournamentTypeService";
import { AppContext } from "@/state/AppContext";
import { useContext, useEffect, useState } from "react";
import Link from 'next/link';


export default function TournamentTypes() {
    const [isLoading, setIsLoading] = useState(true);
    const [tournamentTypes, setTournamentTypes] = useState<ITournamentType[]>([]);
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
                const response = await TournamentTypeService.getAll(storedJwt);
                if (response.data) {
                    setTournamentTypes(response.data);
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
            const response = await TournamentTypeService.delete(storedJwt, id);
            if (!response.errors) {
                setTournamentTypes(tournamentTypes.filter(tournamentTypes => tournamentTypes.id !== id));
            } else {
                console.error("Failed to delete tournament:", response.errors)
                setError("Failed to delete tournament type.")
            }
        }
    }

    if (isLoading) return (<h1>Loading Tournament Types...</h1>);
    if (error) return (<h1>{error}</h1>);

    return (
        <>
            <h1>Tournament Types</h1>

            <p>
                <a href="/poker/tournamenttypes/create">Create New</a>
            </p>
            <table className="table">
                <thead>
                    <tr>
                        <th>
                            Name
                        </th>
                        <th>
                            PlayersPerTable
                        </th>
                        <th>
                            LevelLength
                        </th>
                        <th>
                            BBAnte
                        </th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    {tournamentTypes.map( (item) =>
                        <tr key={item.id}>
                            <td>
                                {item.name}
                            </td>
                            <td>
                                {item.playersPerTable}
                            </td>
                            <td>
                                {item.levelLength}
                            </td>
                            <td>
                                <input 
                                    type="checkbox" 
                                    checked={item.bbAnte} 
                                    disabled 
                                />
                            </td>
                            <td>
                                <Link href={`/poker/tournamenttypes/details?page=${item.id}`}>Details</Link> | 
                                <Link href={`/poker/tournamenttypes/edit?page=${item.id}`}>Edit</Link> | 
                                <Link href={`/poker/tournamenttypes/delete?page=${item.id}`}>Delete</Link> | 
                            </td>
                        </tr>

                    )}
                </tbody>
            </table>
        </>
    );
}