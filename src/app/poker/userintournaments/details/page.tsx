"use client";

import { useState, useEffect, useContext } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import UserInTournamentService from "@/services/UserInTournamentService";
import { IUserInTournament } from "@/domain/IUserInTournament";
import { AppContext } from "@/state/AppContext";
import Link from 'next/link';

export default function UserInTournamentDetailsPage() {
    const [userInTournament, setUserInTournament] = useState<IUserInTournament | null>(null);
    const [error, setError] = useState<string | null>(null);
    const context = useContext(AppContext);
    const searchParams = useSearchParams();
    const id = searchParams.get('page');

    useEffect(() => {
        if (id) {
            const fetchUserInTournament = async () => {
                const storedJwt = localStorage.getItem('jwt');
                if (storedJwt) {
                    try {
                        const response = await UserInTournamentService.getById(storedJwt, id);
                        if (response.data) {
                            setUserInTournament(response.data);
                        } else {
                            setError("Failed to load user in tournament.");
                        }
                    } catch (err) {
                        console.error("Error fetching user in tournament data: ", err);
                        setError("An error occurred while fetching user in tournament data.");
                    }
                } else {
                    setError("No JWT found. Please log in.");
                }
            };
            fetchUserInTournament();
        }
    }, [id]);

    if (error) {
        return <div>{error}</div>;
    }

    if (!userInTournament) {
        return <div>Loading...</div>;
    }

    return (
        <div className="container">
            <main role="main" className="pb-3">
                <h1>Details</h1>
                <div>
                    <h4>User In Tournament</h4>
                    <hr />
                    <dl className="row">
                        <dt className="col-sm-2">Tournament</dt>
                        <dd className="col-sm-10">{userInTournament.tournament?.title}</dd>
                        <dt className="col-sm-2">User</dt>
                        <dd className="col-sm-10">{userInTournament.appUserId}</dd>
                    </dl>
                </div>
                <div>
                    <Link href={`/poker/userintournaments/edit?page=${userInTournament.id}`}>Edit</Link> | 
                    <Link href="/poker/userintournaments">Back to List</Link>
                </div>
            </main>
        </div>
    );
}
