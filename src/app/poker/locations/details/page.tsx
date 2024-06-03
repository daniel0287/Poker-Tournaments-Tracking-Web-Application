"use client";

import { useState, useEffect, useContext } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import LocationService from "@/services/LocationService";
import { ILocation } from "@/domain/ILocation";
import { AppContext } from "@/state/AppContext";
import Link from 'next/link';

export default function LocationDetailsPage() {
    const [location, setLocation] = useState<ILocation | null>(null);
    const [error, setError] = useState<string | null>(null);
    const context = useContext(AppContext);
    const searchParams = useSearchParams();
    const id = searchParams.get('page');

    useEffect(() => {
        if (id) {
            const fetchLocation = async () => {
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
            fetchLocation();
        }
    }, [id]);

    if (error) {
        return <div>{error}</div>;
    }

    if (!location) {
        return <div>Loading...</div>;
    }

    return (
        <div className="container">
            <main role="main" className="pb-3">
                <h1>Details</h1>
                <div>
                    <h4>Location</h4>
                    <hr />
                    <dl className="row">
                        <dt className="col-sm-2">Address</dt>
                        <dd className="col-sm-10">{location.address}</dd>
                        <dt className="col-sm-2">Host</dt>
                        <dd className="col-sm-10">{location.appUserId}</dd>
                    </dl>
                </div>
                <div>
                    <Link href={`/poker/locations/edit?page=${location.id}`}>Edit</Link> |
                    <Link href="/poker/locations">Back to List</Link>
                </div>
            </main>
        </div>
    );
}
