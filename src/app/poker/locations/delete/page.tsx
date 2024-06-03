"use client";

import { useState, useEffect, useContext } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import LocationService from "@/services/LocationService";
import { ILocation } from "@/domain/ILocation";
import { AppContext } from "@/state/AppContext";
import Link from 'next/link';

export default function DeleteLocationPage() {
    const [location, setLocation] = useState<ILocation | null>(null);
    const [error, setError] = useState<string | null>(null);
    const context = useContext(AppContext);
    const router = useRouter();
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

    const handleDelete = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const storedJwt = localStorage.getItem('jwt');
        if (storedJwt && location) {
            try {
                const response = await LocationService.delete(storedJwt, location.id);
                if (!response.errors) {
                    router.push('/poker/locations');
                } else {
                    console.error("Failed to delete location:", response.errors);
                    setError(`Failed to delete location: ${response.errors.join(", ")}`);
                }
            } catch (err) {
                console.error("Error deleting location: ", err);
                setError("An error occurred while deleting location.");
            }
        }
    };

    if (error) {
        return <div>{error}</div>;
    }

    if (!location) {
        return <div>Loading...</div>;
    }

    return (
        <div className="container">
            <main role="main" className="pb-3">
                <h1>Delete</h1>
                <h3>Are you sure you want to delete this?</h3>
                <div>
                    <h4>Location</h4>
                    <hr />
                    <dl className="row">
                        <dt className="col-sm-2">Address</dt>
                        <dd className="col-sm-10">{location.address}</dd>
                        <dt className="col-sm-2">Host</dt>
                        <dd className="col-sm-10">{location.appUserId}</dd>
                    </dl>
                    <form onSubmit={handleDelete}>
                        <input type="hidden" name="Id" value={location.id} />
                        <button type="submit" className="btn btn-danger">Delete</button> |
                        <Link href="/poker/locations">Back to List</Link>
                        <input name="__RequestVerificationToken" type="hidden" value="CfDJ8PSEk8pDmzlCkrmpyr3d8XVPhMZvWIFeEfcz0csEJ8CwaVvcUawqxEUEDQrYhnTj6dR-SOEb7AIfUwsDBrxoLizcB8tUxyE-ys5h73sx_9b9r2CenxSjH2sT5JhIGOVuhMoly89VIpxEACzpUoeYV-RXEaJkr8XDQQYMKnWtN1AYCKQQEcUomAbBlhsqzOn6jQ" />
                    </form>
                </div>
            </main>
        </div>
    );
}
