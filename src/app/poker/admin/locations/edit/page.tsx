"use client"

import { useState, useEffect, useContext } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AppContext } from "@/state/AppContext";
import LocationService from "@/services/LocationService";
import { ILocation } from "@/domain/ILocation";

export default function EditLocation() {
    const [location, setLocation] = useState<ILocation | null>(null);
    const [error, setError] = useState<string | null>(null);
    const context = useContext(AppContext);
    const router = useRouter();
    const searchParams = useSearchParams();
    const id = searchParams.get('page');

    useEffect(() => {
        if (id) {
            const loadLocation = async () => {
                const storedJwt = localStorage.getItem('jwt');
                if (storedJwt) {
                    try {
                        const response = await LocationService.getById(storedJwt, id);
                        if (response.data) {
                            setLocation(response.data);
                        } else {
                            setError("Failed to load location.");
                        }
                    } catch (err) {
                        console.error("Error fetching location data: ", err);
                        setError("An error occurred while fetching location data.");
                    }
                } else {
                    setError("No JWT found. Please log in.");
                }
            };
            loadLocation();
        }
    }, [id]);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (location && id) {
            const storedJwt = localStorage.getItem('jwt');
            if (storedJwt) {
                try {
                    const response = await LocationService.update(storedJwt, location);
                    console.log("Response from update:", response);  // Log the response for debugging
                    if (response.data) {
                        router.push('/poker/admin/locations');
                    } else {
                        console.error("Failed update response:", response);  // Log the failed response
                        setError(`Failed to update location: ${response.errors?.join(", ")}`);
                    }
                } catch (err) {
                    console.error("Error updating location data: ", err);
                    setError("An error occurred while updating location data.");
                }
            } else {
                setError("No JWT found. Please log in.");
            }
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setLocation((prevLocation) => (prevLocation ? { ...prevLocation, [name]: value } : null));
    };

    if (error) {
        return <div>{error}</div>;
    }

    if (!location) {
        return <div>Loading...</div>;
    }

    return (
        <div>
            <h1>Edit Location</h1>
            <form onSubmit={handleSubmit}>
                <div>
                    <label>Address</label>
                    <input 
                        type="text" 
                        name="address" 
                        value={location.address} 
                        onChange={handleChange} 
                    />
                </div>
                <button type="submit">Save</button>
            </form>
        </div>
    );
}
