"use client"

import { useState, useEffect, useContext } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AppContext } from "@/state/AppContext";
import PlacementService from "@/services/PlacementService";
import { IPlacement } from "@/domain/IPlacement";

export default function EditPlacement() {
    const [placement, setPlacement] = useState<IPlacement | null>(null);
    const [error, setError] = useState<string | null>(null);
    const context = useContext(AppContext);
    const router = useRouter();
    const searchParams = useSearchParams();
    const id = searchParams.get('page');

    useEffect(() => {
        if (id) {
            const loadPlacement = async () => {
                const storedJwt = localStorage.getItem('jwt');
                if (storedJwt) {
                    try {
                        const response = await PlacementService.getById(storedJwt, id);
                        if (response.data) {
                            setPlacement(response.data);
                        } else {
                            setError("Failed to load placement.");
                        }
                    } catch (err) {
                        console.error("Error fetching placement data: ", err);
                        setError("An error occurred while fetching placement data.");
                    }
                } else {
                    setError("No JWT found. Please log in.");
                }
            };
            loadPlacement();
        }
    }, [id]);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (placement && id) {
            const storedJwt = localStorage.getItem('jwt');
            if (storedJwt) {
                try {
                    const response = await PlacementService.update(storedJwt, id, placement);
                    console.log("Response from update:", response);  // Log the response for debugging
                    if (response.data) {
                        router.push('/poker/placements');
                    } else {
                        console.error("Failed update response:", response);  // Log the failed response
                        setError(`Failed to update placement: ${response.errors?.join(", ")}`);
                    }
                } catch (err) {
                    console.error("Error updating placement data: ", err);
                    setError("An error occurred while updating placement data.");
                }
            } else {
                setError("No JWT found. Please log in.");
            }
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setPlacement((prevPlacement) => (prevPlacement ? { ...prevPlacement, [name]: value } : null));
    };

    if (error) {
        return <div>{error}</div>;
    }

    if (!placement) {
        return <div>Loading...</div>;
    }

    return (
        <div>
            <h1>Edit Placement</h1>
            <form onSubmit={handleSubmit}>
                <div>
                    <label>Placement Number</label>
                    <input 
                        type="number" 
                        name="number" 
                        value={placement.number} 
                        onChange={handleChange} 
                    />
                </div>
                <div>
                    <label>Tournament ID</label>
                    <input 
                        type="text" 
                        name="tournamentId" 
                        value={placement.tournamentId} 
                        onChange={handleChange} 
                    />
                </div>
                <button type="submit">Save</button>
            </form>
        </div>
    );
}
