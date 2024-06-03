"use client"

import { useState, useEffect, useContext } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AppContext } from "@/state/AppContext";
import UnitService from "@/services/UnitService";
import { IUnit } from "@/domain/IUnit";

export default function EditUnit() { 
    const [unit, setUnit] = useState<IUnit | null>(null);
    const [error, setError] = useState<string | null>(null);
    const context = useContext(AppContext);
    const router = useRouter();
    const searchParams = useSearchParams();
    const id = searchParams.get('page');

    useEffect(() => {
        if (id) {
            const loadUnit = async () => {
                const storedJwt = localStorage.getItem('jwt');
                if (storedJwt) {
                    try {
                        const response = await UnitService.getById(storedJwt, id);
                        if (response.data) {
                            setUnit(response.data);
                        } else {
                            setError("Failed to load unit.");
                        }
                    } catch (err) {
                        console.error("Error fetching unit data: ", err);
                        setError("An error occurred while fetching unit data.");
                    }
                } else {
                    setError("No JWT found. Please log in.");
                }
            };
            loadUnit();
        }
    }, [id]);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (unit && id) {
            const storedJwt = localStorage.getItem('jwt');
            if (storedJwt) {
                try {
                    const response = await UnitService.update(storedJwt, id, unit);
                    console.log("Response from update:", response);  // Log the response for debugging
                    if (response.data) {
                        router.push('/poker/units');
                    } else {
                        console.error("Failed update response:", response);  // Log the failed response
                        setError(`Failed to update unit: ${response.errors?.join(", ")}`);
                    }
                } catch (err) {
                    console.error("Error updating unit data: ", err);
                    setError("An error occurred while updating unit data.");
                }
            } else {
                setError("No JWT found. Please log in.");
            }
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setUnit((prevUnit) => (prevUnit ? { ...prevUnit, [name]: value } : null));
    };

    if (error) {
        return <div>{error}</div>;
    }

    if (!unit) {
        return <div>Loading...</div>;
    }

    return (
        <div>
            <h1>Edit Unit</h1>
            <form onSubmit={handleSubmit}>
                <div>
                    <label>Name</label>
                    <input 
                        type="text" 
                        name="name" 
                        value={unit.name} 
                        onChange={handleChange} 
                    />
                </div>
                <button type="submit">Save</button>
            </form>
        </div>
    );
}
