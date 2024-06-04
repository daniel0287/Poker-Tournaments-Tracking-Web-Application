"use client";

import { useState, useEffect, useContext } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import PlacementService from "@/services/PlacementService";
import { IPlacement } from "@/domain/IPlacement";
import { AppContext } from "@/state/AppContext";
import Link from 'next/link';

export default function DeletePlacementPage() {
    const [placement, setPlacement] = useState<IPlacement | null>(null);
    const [error, setError] = useState<string | null>(null);
    const context = useContext(AppContext);
    const router = useRouter();
    const searchParams = useSearchParams();
    const id = searchParams.get('page');

    useEffect(() => {
        if (id) {
            const fetchPlacement = async () => {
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
            fetchPlacement();
        }
    }, [id]);

    const handleDelete = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const storedJwt = localStorage.getItem('jwt');
        if (storedJwt && placement) {
            try {
                const response = await PlacementService.delete(storedJwt, placement.id);
                if (!response.errors) {
                    router.push('/poker/placements');
                } else {
                    console.error("Failed to delete placement:", response.errors);
                    setError(`Failed to delete placement: ${response.errors.join(", ")}`);
                }
            } catch (err) {
                console.error("Error deleting placement: ", err);
                setError("An error occurred while deleting placement.");
            }
        }
    };

    if (error) {
        return <div>{error}</div>;
    }

    if (!placement) {
        return <div>Loading...</div>;
    }

    return (
        <div className="container">
            <main role="main" className="pb-3">
                <h1>Delete</h1>
                <h3>Are you sure you want to delete this?</h3>
                <div>
                    <h4>Placement</h4>
                    <hr />
                    <dl className="row">
                        <dt className="col-sm-2">Placement</dt>
                        <dd className="col-sm-10">{placement.number}</dd>
                        <dt className="col-sm-2">Tournament</dt>
                        <dd className="col-sm-10">{placement.tournamentId}</dd>
                    </dl>
                    <form onSubmit={handleDelete}>
                        <input type="hidden" name="Id" value={placement.id} />
                        <button type="submit" className="btn btn-danger">Delete</button> |
                        <Link href="/poker/placements">Back to List</Link>
                        <input name="__RequestVerificationToken" type="hidden" value="CfDJ8PSEk8pDmzlCkrmpyr3d8XVPhMZvWIFeEfcz0csEJ8CwaVvcUawqxEUEDQrYhnTj6dR-SOEb7AIfUwsDBrxoLizcB8tUxyE-ys5h73sx_9b9r2CenxSjH2sT5JhIGOVuhMoly89VIpxEACzpUoeYV-RXEaJkr8XDQQYMKnWtN1AYCKQQEcUomAbBlhsqzOn6jQ" />
                    </form>
                </div>
            </main>
        </div>
    );
}
