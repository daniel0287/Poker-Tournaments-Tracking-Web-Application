"use client";

import { useState, useEffect, useContext } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import UserInTournamentService from "@/services/UserInTournamentService";
import { IUserInTournament } from "@/domain/IUserInTournament";
import { AppContext } from "@/state/AppContext";
import Link from 'next/link';

export default function DeleteUserInTournamentPage() {
    const [userInTournament, setUserInTournament] = useState<IUserInTournament | null>(null);
    const [error, setError] = useState<string | null>(null);
    const context = useContext(AppContext);
    const router = useRouter();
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

    const handleDelete = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const storedJwt = localStorage.getItem('jwt');
        if (storedJwt && userInTournament) {
            try {
                const response = await UserInTournamentService.delete(storedJwt, userInTournament.id);
                if (!response.errors) {
                    router.push('/poker/userintournaments');
                } else {
                    console.error("Failed to delete user in tournament:", response.errors);
                    setError(`Failed to delete user in tournament: ${response.errors.join(", ")}`);
                }
            } catch (err) {
                console.error("Error deleting user in tournament: ", err);
                setError("An error occurred while deleting user in tournament.");
            }
        }
    };

    if (error) {
        return <div>{error}</div>;
    }

    if (!userInTournament) {
        return <div>Loading...</div>;
    }

    return (
        <div className="container">
            <main role="main" className="pb-3">
                <h1>Delete</h1>
                <h3>Are you sure you want to delete this?</h3>
                <div>
                    <h4>User in Tournament</h4>
                    <hr />
                    <dl className="row">
                        <dt className="col-sm-2">Tournament</dt>
                        <dd className="col-sm-10">{userInTournament.tournament?.title}</dd>
                        <dt className="col-sm-2">User ID</dt>
                        <dd className="col-sm-10">{userInTournament.appUserId}</dd>
                    </dl>
                    <form onSubmit={handleDelete}>
                        <input type="hidden" name="Id" value={userInTournament.id} />
                        <button type="submit" className="btn btn-danger">Delete</button> |
                        <Link href="/poker/userintournaments">Back to List</Link>
                        <input name="__RequestVerificationToken" type="hidden" value="CfDJ8PSEk8pDmzlCkrmpyr3d8XVPhMZvWIFeEfcz0csEJ8CwaVvcUawqxEUEDQrYhnTj6dR-SOEb7AIfUwsDBrxoLizcB8tUxyE-ys5h73sx_9b9r2CenxSjH2sT5JhIGOVuhMoly89VIpxEACzpUoeYV-RXEaJkr8XDQQYMKnWtN1AYCKQQEcUomAbBlhsqzOn6jQ" />
                    </form>
                </div>
            </main>
        </div>
    );
}
