"use client";

import { useState, useEffect, useContext } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AppContext } from "@/state/AppContext";
import UserInTournamentService from "@/services/UserInTournamentService";
import TournamentService from "@/services/TournamentService";
import { IUserInTournament } from "@/domain/IUserInTournament";
import { ITournament } from "@/domain/ITournament";

export default function EditUserInTournamentPage() {
    const [userInTournament, setUserInTournament] = useState<IUserInTournament | null>(null);
    const [tournaments, setTournaments] = useState<ITournament[]>([]);
    const [error, setError] = useState<string | null>(null);
    const context = useContext(AppContext);
    const router = useRouter();
    const searchParams = useSearchParams();
    const id = searchParams.get('page');

    useEffect(() => {
        if (id) {
            const fetchData = async () => {
                const storedJwt = localStorage.getItem('jwt');
                if (storedJwt) {
                    try {
                        const [tournamentResult, userInTournamentResult] = await Promise.all([
                            TournamentService.getAll(storedJwt),
                            UserInTournamentService.getById(storedJwt, id)
                        ]);

                        if (tournamentResult.errors) {
                            setError(tournamentResult.errors.join(', '));
                        } else {
                            setTournaments(tournamentResult.data || []);
                        }

                        if (userInTournamentResult.errors) {
                            setError(userInTournamentResult.errors.join(', '));
                        } else {
                            setUserInTournament(userInTournamentResult.data || null);
                        }
                    } catch (err) {
                        console.error("Error fetching data: ", err);
                        setError("An error occurred while fetching data.");
                    }
                } else {
                    setError("No JWT found. Please log in.");
                }
            };
            fetchData();
        }
    }, [id]);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (userInTournament && id) {
            const storedJwt = localStorage.getItem('jwt');
            if (storedJwt) {
                try {
                    const response = await UserInTournamentService.update(storedJwt, id, userInTournament);
                    console.log("Response from update:", response);
                    if (response.data) {
                        router.push('/poker/userintournaments');
                    } else {
                        console.error("Failed update response:", response);
                        setError(`Failed to update user in tournament: ${response.errors?.join(", ")}`);
                    }
                } catch (err) {
                    console.error("Error updating user in tournament data: ", err);
                    setError("An error occurred while updating user in tournament data.");
                }
            } else {
                setError("No JWT found. Please log in.");
            }
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
        const { name, value } = e.target;
        setUserInTournament((prevData) => (prevData ? { ...prevData, [name]: value } : null));
    };

    if (error) {
        return <div>{error}</div>;
    }

    if (!userInTournament) {
        return <div>Loading...</div>;
    }

    return (
        <div>
            <h1>Edit User in Tournament</h1>
            <form onSubmit={handleSubmit}>
                <div>
                    <label>Tournament</label>
                    <select
                        name="tournamentId"
                        value={userInTournament.tournamentId}
                        onChange={handleChange}
                    >
                        <option value="">Select a tournament</option>
                        {tournaments.map((tournament) => (
                            <option key={tournament.id} value={tournament.id}>
                                {tournament.title}
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <label>User ID</label>
                    <input
                        type="text"
                        name="appUserId"
                        value={userInTournament.appUserId}
                        onChange={handleChange}
                        placeholder="Enter user ID"
                    />
                </div>
                <button type="submit">Save</button>
            </form>
        </div>
    );
}
