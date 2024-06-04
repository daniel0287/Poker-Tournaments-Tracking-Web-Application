"use client";

import { useState, useEffect, useContext } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import TournamentService from "@/services/TournamentService";
import { ITournament } from "@/domain/ITournament";
import { AppContext } from "@/state/AppContext";
import Link from 'next/link';

export default function TournamentDetailsPage() {
    const [tournament, setTournament] = useState<ITournament | null>(null);
    const [error, setError] = useState<string | null>(null);
    const context = useContext(AppContext);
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

    if (error) {
        return <div>{error}</div>;
    }

    if (!tournament) {
        return <div>Loading...</div>;
    }

    return (
        <div className="container">
            <main role="main" className="pb-3">
                <h1>Details</h1>
                <div>
                    <h4>Tournament</h4>
                    <hr />
                    <dl className="row">
                        <dt className="col-sm-2">Title</dt>
                        <dd className="col-sm-10">{tournament.title}</dd>
                        <dt className="col-sm-2">HostId</dt>
                        <dd className="col-sm-10">{tournament.appUserId}</dd>
                        <dt className="col-sm-2">TournamentType</dt>
                        <dd className="col-sm-10">{tournament.tournamentTypeId}</dd>
                        <dt className="col-sm-2">Location</dt>
                        <dd className="col-sm-10">{tournament.locationId}</dd>
                        <dt className="col-sm-2">Description</dt>
                        <dd className="col-sm-10">{tournament.description}</dd>
                        <dt className="col-sm-2">Date</dt>
                        <dd className="col-sm-10">{tournament.date}</dd>
                        <dt className="col-sm-2">LateReg</dt>
                        <dd className="col-sm-10">{tournament.lateReg}</dd>
                        <dt className="col-sm-2">StartTime</dt>
                        <dd className="col-sm-10">{tournament.startTime}</dd>
                        <dt className="col-sm-2">EndTime</dt>
                        <dd className="col-sm-10">{tournament.endTime}</dd>
                        <dt className="col-sm-2">BuyIn</dt>
                        <dd className="col-sm-10">{tournament.buyIn}</dd>
                        <dt className="col-sm-2">MaxPlayers</dt>
                        <dd className="col-sm-10">{tournament.maxPlayers}</dd>
                    </dl>
                </div>
                <div>
                    <Link href={`/poker/tournaments/edit?page=${tournament.id}`}>Edit</Link> | 
                    <Link href="/poker/tournaments">Back to List</Link>
                </div>
            </main>
        </div>
    );
}
