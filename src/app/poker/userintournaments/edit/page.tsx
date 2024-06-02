"use client"

import { useState, useEffect, useContext } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AppContext } from "@/state/AppContext";
import UserInTournamentService from "@/services/UserInTournamentService";
import { IUserInTournament } from "@/domain/IUserInTournament";

export default function EditUserInTournament() {
    const [userInTournament, setUserInTournament] = useState<IUserInTournament | null>(null);
    const [error, setError] = useState<string | null>(null);
    const context = useContext(AppContext);
    const router = useRouter();
    const searchParams = useSearchParams();
    const id = searchParams.get('id');

    useEffect(() => {
        if (id) {
            const loadUserInTournament = async () => {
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
            loadUserInTournament();
        }
    }, [id]);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (userInTournament && id) {
            const storedJwt = localStorage.getItem('jwt');
            if (storedJwt) {
                try {
                    const response = await UserInTournamentService.update(storedJwt, id, userInTournament);
                    console.log("Response from update:", response);  // Log the response for debugging
                    if (response.data) {
                        router.push('/poker/userintournaments');
                    } else {
                        console.error("Failed update response:", response);  // Log the failed response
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

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setUserInTournament((prevUserInTournament) => (prevUserInTournament ? { ...prevUserInTournament, [name]: value } : null));
    };

    if (error) {
        return <div>{error}</div>;
    }

    if (!userInTournament) {
        return <div>Loading...</div>;
    }

    return (
        <div>
            <h1>Edit User In Tournament</h1>
            <form onSubmit={handleSubmit}>
                <div>
                    <label>Tournament ID</label>
                    <input 
                        type="text" 
                        name="tournamentId" 
                        value={userInTournament.tournamentId} 
                        onChange={handleChange} 
                    />
                </div>
                <div>
                    <label>User ID</label>
                    <input 
                        type="text" 
                        name="appUserId" 
                        value={userInTournament.appUserId} 
                        onChange={handleChange} 
                    />
                </div>
                <button type="submit">Save</button>
            </form>
        </div>
    );
}
