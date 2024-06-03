"use client";

import { useState, useEffect, useContext } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import TournamentService from "@/services/TournamentService";
import { ITournament } from "@/domain/ITournament";
import { AppContext } from "@/state/AppContext";
import Link from 'next/link';

export default function DeleteTournamentPage() {
    const [tournament, setTournament] = useState<ITournament | null>(null);
    const [error, setError] = useState<string | null>(null);
    const context = useContext(AppContext);
    const router = useRouter();
    const searchParams = useSearchParams();
    const id = searchParams.get('page');

    useEffect(() => {
        if (id) {
            const fetchTournament = async () => {
                const storedJwt = localStorage.getItem('jwt');
                if (storedJwt) {
                    try {
                        const response = await TournamentService.getById(storedJwt, id);
                        if (response.data) {
                            setTournament(response.data);
                        } else {
                            setError("Failed to load tournament.");
                        }
                    } catch (err) {
                        console.error("Error fetching tournament data: ", err);
                        setError("An error occurred while fetching tournament data.");
                    }
                } else {
                    setError("No JWT found. Please log in.");
                }
            };
            fetchTournament();
        }
    }, [id]);

    const handleDelete = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const storedJwt = localStorage.getItem('jwt');
        if (storedJwt && tournament) {
            try {
                const response = await TournamentService.delete(storedJwt, tournament.id);
                if (!response.errors) {
                    router.push('/poker/tournaments');
                } else {
                    console.error("Failed to delete tournament:", response.errors);
                    setError(`Failed to delete tournament: ${response.errors.join(", ")}`);
                }
            } catch (err) {
                console.error("Error deleting tournament: ", err);
                setError("An error occurred while deleting tournament.");
            }
        }
    };

    if (error) {
        return <div>{error}</div>;
    }

    if (!tournament) {
        return <div>Loading...</div>;
    }

    return (
        <div className="container">
            <main role="main" className="pb-3">
                <h1>Delete</h1>
                <h3>Are you sure you want to delete this?</h3>
                <div>
                    <h4>Tournament</h4>
                    <hr />
                    <dl className="row">
                        <dt className="col-sm-2">Title</dt>
                        <dd className="col-sm-10">{tournament.title}</dd>
                        <dt className="col-sm-2">Host ID</dt>
                        <dd className="col-sm-10">{tournament.appUserId}</dd>
                        <dt className="col-sm-2">Tournament Type</dt>
                        <dd className="col-sm-10">{tournament.tournamentTypeId}</dd>
                        <dt className="col-sm-2">Location</dt>
                        <dd className="col-sm-10">{tournament.locationId}</dd>
                        <dt className="col-sm-2">Description</dt>
                        <dd className="col-sm-10">{tournament.description}</dd>
                        <dt className="col-sm-2">Date</dt>
                        <dd className="col-sm-10">{tournament.date}</dd>
                        <dt className="col-sm-2">Late Registration</dt>
                        <dd className="col-sm-10">{tournament.lateReg}</dd>
                        <dt className="col-sm-2">Start Time</dt>
                        <dd className="col-sm-10">{tournament.startTime}</dd>
                        <dt className="col-sm-2">End Time</dt>
                        <dd className="col-sm-10">{tournament.endTime}</dd>
                        <dt className="col-sm-2">Buy In</dt>
                        <dd className="col-sm-10">{tournament.buyIn}</dd>
                        <dt className="col-sm-2">Max Players</dt>
                        <dd className="col-sm-10">{tournament.maxPlayers}</dd>
                    </dl>
                    <form onSubmit={handleDelete}>
                        <input type="hidden" name="Id" value={tournament.id} />
                        <button type="submit" className="btn btn-danger">Delete</button> |
                        <Link href="/poker/tournaments">Back to List</Link>
                        <input name="__RequestVerificationToken" type="hidden" value="CfDJ8PSEk8pDmzlCkrmpyr3d8XVPhMZvWIFeEfcz0csEJ8CwaVvcUawqxEUEDQrYhnTj6dR-SOEb7AIfUwsDBrxoLizcB8tUxyE-ys5h73sx_9b9r2CenxSjH2sT5JhIGOVuhMoly89VIpxEACzpUoeYV-RXEaJkr8XDQQYMKnWtN1AYCKQQEcUomAbBlhsqzOn6jQ" />
                    </form>
                </div>
            </main>
        </div>
    );
}
