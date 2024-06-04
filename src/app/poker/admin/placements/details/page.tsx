"use client";

import { useState, useEffect, useContext } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import PlacementService from "@/services/PlacementService";
import { IPlacement } from "@/domain/IPlacement";
import { AppContext } from "@/state/AppContext";
import Link from 'next/link';

export default function PlacementDetailsPage() {
    const [placement, setPlacement] = useState<IPlacement | null>(null);
    const [error, setError] = useState<string | null>(null);
    const context = useContext(AppContext);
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

    if (error) {
        return <div>{error}</div>;
    }

    if (!placement) {
        return <div>Loading...</div>;
    }

    return (
        <div className="container">
            <main role="main" className="pb-3">
                <h1>Details</h1>
                <div>
                    <h4>Placement</h4>
                    <hr />
                    <dl className="row">
                        <dt className="col-sm-2">Placement Number</dt>
                        <dd className="col-sm-10">{placement.number}</dd>
                        <dt className="col-sm-2">Tournament</dt>
                        <dd className="col-sm-10">{placement.tournamentId}</dd>
                    </dl>
                </div>
                <div>
                    <Link href={`/poker/placements/edit?page=${placement.id}`}>Edit</Link> |
                    <Link href="/poker/placements">Back to List</Link>
                </div>
            </main>
        </div>
    );
}
