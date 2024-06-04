"use client"

import { useState, useEffect, useContext } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AppContext } from "@/state/AppContext";
import DealerService from "@/services/DealerService";
import { IDealer } from "@/domain/IDealer";

export default function EditDealer() {
    const [dealer, setDealer] = useState<IDealer | null>(null);
    const [error, setError] = useState<string | null>(null);
    const context = useContext(AppContext);
    const router = useRouter();
    const searchParams = useSearchParams();
    const id = searchParams.get('page');

    useEffect(() => {
        if (id) {
            const loadDealer = async () => {
                const storedJwt = localStorage.getItem('jwt');
                if (storedJwt) {
                    try {
                        const response = await DealerService.getById(storedJwt, id);
                        if (response.data) {
                            setDealer(response.data);
                        } else {
                            setError("Failed to load dealer.");
                        }
                    } catch (err) {
                        console.error("Error fetching dealer data: ", err);
                        setError("An error occurred while fetching dealer data.");
                    }
                } else {
                    setError("No JWT found. Please log in.");
                }
            };
            loadDealer();
        }
    }, [id]);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (dealer && id) {
            const storedJwt = localStorage.getItem('jwt');
            if (storedJwt) {
                try {
                    const response = await DealerService.update(storedJwt, id, dealer);
                    if (response.data) {
                        router.push('/poker/admin/dealers');
                    } else {
                        console.error("Failed update response:", response);  // Log the failed response
                        setError(`Failed to update dealer: ${response.errors?.join(", ")}`);
                    }
                } catch (err) {
                    console.error("Error updating dealer data: ", err);
                    setError("An error occurred while updating dealer data.");
                }
            } else {
                setError("No JWT found. Please log in.");
            }
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setDealer((prevDealer) => (prevDealer ? { ...prevDealer, [name]: value } : null));
    };

    if (error) {
        return <div>{error}</div>;
    }

    if (!dealer) {
        return <div>Loading...</div>;
    }

    return (
        <div>
            <h1>Edit Dealer</h1>
            <form onSubmit={handleSubmit}>
                <div>
                    <label>Username</label>
                    <input 
                        type="text" 
                        name="username" 
                        value={dealer.username} 
                        onChange={handleChange} 
                    />
                </div>
                <div>
                    <label>Tournament ID</label>
                    <input 
                        type="text" 
                        name="tournamentId" 
                        value={dealer.tournamentId} 
                        onChange={handleChange} 
                    />
                </div>
                <button type="submit">Save</button>
            </form>
        </div>
    );
}
