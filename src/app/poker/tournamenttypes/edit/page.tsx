"use client"

import { useState, useEffect, useContext } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AppContext } from "@/state/AppContext";
import TournamentTypeService from "@/services/TournamentTypeService";
import { ITournamentType } from "@/domain/ITournamentType";

export default function EditTournamentType() {
    const [tournamentType, setTournamentType] = useState<ITournamentType | null>(null);
    const [error, setError] = useState<string | null>(null);
    const context = useContext(AppContext);
    const router = useRouter();
    const searchParams = useSearchParams();
    const id = searchParams.get('page');

    useEffect(() => {
        if (id) {
            const loadTournamentType = async () => {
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
            loadTournamentType();
        }
    }, [id]);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (tournamentType && id) {
            const storedJwt = localStorage.getItem('jwt');
            if (storedJwt) {
                try {
                    const response = await TournamentTypeService.update(storedJwt, id, tournamentType);
                    console.log("Response from update:", response);  // Log the response for debugging
                    if (response.data) {
                        router.push('/poker/tournamenttypes');
                    } else {
                        console.error("Failed update response:", response);  // Log the failed response
                        setError(`Failed to update tournament type: ${response.errors?.join(", ")}`);
                    }
                } catch (err) {
                    console.error("Error updating tournament type data: ", err);
                    setError("An error occurred while updating tournament type data.");
                }
            } else {
                setError("No JWT found. Please log in.");
            }
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type, checked } = e.target;
        const newValue = type === "checkbox" ? checked : value;
        setTournamentType((prevTournamentType) => (prevTournamentType ? { ...prevTournamentType, [name]: newValue } : null));
    };

    if (error) {
        return <div>{error}</div>;
    }

    if (!tournamentType) {
        return <div>Loading...</div>;
    }

    return (
        <div>
            <h1>Edit Tournament Type</h1>
            <form onSubmit={handleSubmit}>
                <div>
                    <label>Name</label>
                    <input 
                        type="text" 
                        name="name" 
                        value={tournamentType.name} 
                        onChange={handleChange} 
                    />
                </div>
                <div>
                    <label>Players Per Table</label>
                    <input 
                        type="number" 
                        name="playersPerTable" 
                        value={tournamentType.playersPerTable} 
                        onChange={handleChange} 
                    />
                </div>
                <div>
                    <label>Level Length</label>
                    <input 
                        type="number" 
                        name="levelLength" 
                        value={tournamentType.levelLength} 
                        onChange={handleChange} 
                    />
                </div>
                <div>
                    <label>BB Ante</label>
                    <input 
                        type="checkbox" 
                        name="bbAnte" 
                        checked={tournamentType.bbAnte} 
                        onChange={handleChange} 
                    />
                </div>
                <button type="submit">Save</button>
            </form>
        </div>
    );
}
