"use client";

import { useState, useEffect, useContext } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import TournamentTypeService from "@/services/TournamentTypeService";
import { ITournamentType } from "@/domain/ITournamentType";
import { AppContext } from "@/state/AppContext";
import Link from 'next/link';

export default function TournamentTypeDetailsPage() {
    const [tournamentType, setTournamentType] = useState<ITournamentType | null>(null);
    const [error, setError] = useState<string | null>(null);
    const context = useContext(AppContext);
    const searchParams = useSearchParams();
    const id = searchParams.get('page');

    useEffect(() => {
        if (id) {
            const fetchTournamentType = async () => {
                const storedJwt = localStorage.getItem('jwt');
                if (storedJwt) {
                    try {
                        const response = await TournamentTypeService.getById(storedJwt, id);
                        if (response.data) {
                            setTournamentType(response.data);
                        } else {
                            setError("Failed to load tournament type.");
                        }
                    } catch (err) {
                        console.error("Error fetching tournament type data: ", err);
                        setError("An error occurred while fetching tournament type data.");
                    }
                } else {
                    setError("No JWT found. Please log in.");
                }
            };
            fetchTournamentType();
        }
    }, [id]);

    if (error) {
        return <div>{error}</div>;
    }

    if (!tournamentType) {
        return <div>Loading...</div>;
    }

    return (
        <div className="container">
            <main role="main" className="pb-3">
                <h1>Details</h1>
                <div>
                    <h4>Tournament Type</h4>
                    <hr />
                    <dl className="row">
                        <dt className="col-sm-2">Name</dt>
                        <dd className="col-sm-10">{tournamentType.name}</dd>
                        <dt className="col-sm-2">Players Per Table</dt>
                        <dd className="col-sm-10">{tournamentType.playersPerTable}</dd>
                        <dt className="col-sm-2">Level Length</dt>
                        <dd className="col-sm-10">{tournamentType.levelLength}</dd>
                        <dt className="col-sm-2">BB Ante</dt>
                        <dd className="col-sm-10">
                            <input type="checkbox" checked={tournamentType.bbAnte} disabled />
                        </dd>
                    </dl>
                </div>
                <div>
                    <Link href={`/poker/tournamenttypes/edit?page=${tournamentType.id}`}>Edit</Link> | 
                    <Link href="/poker/tournamenttypes">Back to List</Link>
                </div>
            </main>
        </div>
    );
}
