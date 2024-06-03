"use client";

import { useState, useEffect, useContext } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import TournamentTypeService from "@/services/TournamentTypeService";
import { ITournamentType } from "@/domain/ITournamentType";
import { AppContext } from "@/state/AppContext";
import Link from 'next/link';

export default function DeleteTournamentTypePage() {
    const [tournamentType, setTournamentType] = useState<ITournamentType | null>(null);
    const [error, setError] = useState<string | null>(null);
    const context = useContext(AppContext);
    const router = useRouter();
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

    const handleDelete = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const storedJwt = localStorage.getItem('jwt');
        if (storedJwt && tournamentType) {
            try {
                const response = await TournamentTypeService.delete(storedJwt, tournamentType.id);
                if (!response.errors) {
                    router.push('/poker/tournamenttypes');
                } else {
                    console.error("Failed to delete tournament type:", response.errors);
                    setError(`Failed to delete tournament type: ${response.errors.join(", ")}`);
                }
            } catch (err) {
                console.error("Error deleting tournament type: ", err);
                setError("An error occurred while deleting tournament type.");
            }
        }
    };

    if (error) {
        return <div>{error}</div>;
    }

    if (!tournamentType) {
        return <div>Loading...</div>;
    }

    return (
        <div className="container">
            <main role="main" className="pb-3">
                <h1>Delete</h1>
                <h3>Are you sure you want to delete this?</h3>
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
                        <dt className="col-sm-2">Big Blind Ante</dt>
                        <dd className="col-sm-10">
                            <input 
                                type="checkbox" 
                                checked={tournamentType.bbAnte} 
                                disabled 
                            />
                        </dd>
                    </dl>
                    <form onSubmit={handleDelete}>
                        <input type="hidden" name="Id" value={tournamentType.id} />
                        <button type="submit" className="btn btn-danger">Delete</button> |
                        <Link href="/poker/tournamenttypes">Back to List</Link>
                        <input name="__RequestVerificationToken" type="hidden" value="CfDJ8PSEk8pDmzlCkrmpyr3d8XVPhMZvWIFeEfcz0csEJ8CwaVvcUawqxEUEDQrYhnTj6dR-SOEb7AIfUwsDBrxoLizcB8tUxyE-ys5h73sx_9b9r2CenxSjH2sT5JhIGOVuhMoly89VIpxEACzpUoeYV-RXEaJkr8XDQQYMKnWtN1AYCKQQEcUomAbBlhsqzOn6jQ" />
                    </form>
                </div>
            </main>
        </div>
    );
}
