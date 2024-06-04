"use client"

import { useState, useEffect, useContext } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AppContext } from "@/state/AppContext";
import PrizeService from "@/services/PrizeService";
import { IPrize } from "@/domain/IPrize";

export default function EditPrize() {
    const [prize, setPrize] = useState<IPrize | null>(null);
    const [error, setError] = useState<string | null>(null);
    const context = useContext(AppContext);
    const router = useRouter();
    const searchParams = useSearchParams();
    const id = searchParams.get('page');

    useEffect(() => {
        if (id) {
            const loadPrize = async () => {
                const storedJwt = localStorage.getItem('jwt');
                if (storedJwt) {
                    try {
                        const response = await PrizeService.getById(storedJwt, id);
                        if (response.data) {
                            setPrize(response.data);
                        } else {
                            setError("Failed to load prize.");
                        }
                    } catch (err) {
                        console.error("Error fetching prize data: ", err);
                        setError("An error occurred while fetching prize data.");
                    }
                } else {
                    setError("No JWT found. Please log in.");
                }
            };
            loadPrize();
        }
    }, [id]);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (prize && id) {
            const storedJwt = localStorage.getItem('jwt');
            if (storedJwt) {
                try {
                    const response = await PrizeService.update(storedJwt, id, prize);
                    console.log("Response from update:", response);  // Log the response for debugging
                    if (response.data) {
                        router.push('/poker/prizes');
                    } else {
                        console.error("Failed update response:", response);  // Log the failed response
                        setError(`Failed to update prize: ${response.errors?.join(", ")}`);
                    }
                } catch (err) {
                    console.error("Error updating prize data: ", err);
                    setError("An error occurred while updating prize data.");
                }
            } else {
                setError("No JWT found. Please log in.");
            }
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setPrize((prevPrize) => (prevPrize ? { ...prevPrize, [name]: value } : null));
    };

    if (error) {
        return <div>{error}</div>;
    }

    if (!prize) {
        return <div>Loading...</div>;
    }

    return (
        <div>
            <h1>Edit Prize</h1>
            <form onSubmit={handleSubmit}>
                <div>
                    <label>Name</label>
                    <input 
                        type="text" 
                        name="name" 
                        value={prize.name} 
                        onChange={handleChange} 
                    />
                </div>
                <div>
                    <label>Placement ID</label>
                    <input 
                        type="text" 
                        name="placementId" 
                        value={prize.placementId} 
                        onChange={handleChange} 
                    />
                </div>
                <div>
                    <label>Unit ID</label>
                    <input 
                        type="text" 
                        name="unitId" 
                        value={prize.unitId || ''} 
                        onChange={handleChange} 
                    />
                </div>
                <div>
                    <label>Type</label>
                    <input 
                        type="text" 
                        name="type" 
                        value={prize.type} 
                        onChange={handleChange} 
                    />
                </div>
                <div>
                    <label>Amount</label>
                    <input 
                        type="number" 
                        name="amount" 
                        value={prize.amount} 
                        onChange={handleChange} 
                    />
                </div>
                <div>
                    <label>Description</label>
                    <input 
                        type="text" 
                        name="description" 
                        value={prize.description || ''} 
                        onChange={handleChange} 
                    />
                </div>
                <button type="submit">Save</button>
            </form>
        </div>
    );
}
