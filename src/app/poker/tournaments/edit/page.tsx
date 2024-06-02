"use client"

import { useState, useEffect, useContext } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AppContext } from "@/state/AppContext";
import TournamentService from "@/services/TournamentService";
import { ITournament } from "@/domain/ITournament";

export default function EditTournament() {
    const [tournament, setTournament] = useState<ITournament | null>(null);
    const [error, setError] = useState<string | null>(null);
    const context = useContext(AppContext);
    const router = useRouter();
    const searchParams = useSearchParams();
    const id = searchParams.get('page');

    useEffect(() => {
        if (id) {
            const loadTournament = async () => {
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
            loadTournament();
        }
    }, [id]);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (tournament && id) {
            const storedJwt = localStorage.getItem('jwt');
            if (storedJwt) {
                try {
                    const response = await TournamentService.update(storedJwt, id, tournament);
                    console.log("Response from update:", response);  // Log the response for debugging
                    if (response.data) {
                        router.push('/poker/tournaments');
                    } else {
                        console.error("Failed update response:", response);  // Log the failed response
                        setError(`Failed to update tournament: ${response.errors?.join(", ")}`);
                    }
                } catch (err) {
                    console.error("Error updating tournament data: ", err);
                    setError("An error occurred while updating tournament data.");
                }
            } else {
                setError("No JWT found. Please log in.");
            }
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setTournament((prevTournament) => (prevTournament ? { ...prevTournament, [name]: value } : null));
    };

    if (error) {
        return <div>{error}</div>;
    }

    if (!tournament) {
        return <div>Loading...</div>;
    }

    return (
        <div>
            <h1>Edit Tournament</h1>
            <form onSubmit={handleSubmit}>
                <div>
                    <label>Title</label>
                    <input 
                        type="text" 
                        name="title" 
                        value={tournament.title} 
                        onChange={handleChange} 
                    />
                </div>
                <div>
                    <label>Description</label>
                    <input 
                        type="text" 
                        name="description" 
                        value={tournament.description || ''} 
                        onChange={handleChange} 
                    />
                </div>
                <div>
                    <label>Date</label>
                    <input 
                        type="date" 
                        name="date" 
                        value={tournament.date} 
                        onChange={handleChange} 
                    />
                </div>
                <div>
                    <label>Late Registration</label>
                    <input 
                        type="time" 
                        name="lateReg" 
                        value={tournament.lateReg} 
                        onChange={handleChange} 
                    />
                </div>
                <div>
                    <label>Start Time</label>
                    <input 
                        type="time" 
                        name="startTime" 
                        value={tournament.startTime} 
                        onChange={handleChange} 
                    />
                </div>
                <div>
                    <label>End Time</label>
                    <input 
                        type="time" 
                        name="endTime" 
                        value={tournament.endTime} 
                        onChange={handleChange} 
                    />
                </div>
                <div>
                    <label>Buy-In</label>
                    <input 
                        type="number" 
                        name="buyIn" 
                        value={tournament.buyIn} 
                        onChange={handleChange} 
                    />
                </div>
                <div>
                    <label>Max Players</label>
                    <input 
                        type="number" 
                        name="maxPlayers" 
                        value={tournament.maxPlayers} 
                        onChange={handleChange} 
                    />
                </div>
                <div>
                    <label>Tournament Type ID</label>
                    <input 
                        type="text" 
                        name="tournamentTypeId" 
                        value={tournament.tournamentTypeId || ''} 
                        onChange={handleChange} 
                    />
                </div>
                <div>
                    <label>Location ID</label>
                    <input 
                        type="text" 
                        name="locationId" 
                        value={tournament.locationId || ''} 
                        onChange={handleChange} 
                    />
                </div>
                <button type="submit">Save</button>
            </form>
        </div>
    );
}
