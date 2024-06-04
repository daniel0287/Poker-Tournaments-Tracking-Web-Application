"use client";

import { useState, useEffect, useContext } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import PrizeService from "@/services/PrizeService";
import { IPrize } from "@/domain/IPrize";
import { AppContext } from "@/state/AppContext";
import Link from 'next/link';

export default function PrizeDetailsPage() {
    const [prize, setPrize] = useState<IPrize | null>(null);
    const [error, setError] = useState<string | null>(null);
    const context = useContext(AppContext);
    const searchParams = useSearchParams();
    const id = searchParams.get('page');

    useEffect(() => {
        if (id) {
            const fetchPrize = async () => {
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
            fetchPrize();
        }
    }, [id]);

    if (error) {
        return <div>{error}</div>;
    }

    if (!prize) {
        return <div>Loading...</div>;
    }

    return (
        <div className="container">
            <main role="main" className="pb-3">
                <h1>Details</h1>
                <div>
                    <h4>Prize</h4>
                    <hr />
                    <dl className="row">
                        <dt className="col-sm-2">Name</dt>
                        <dd className="col-sm-10">{prize.name}</dd>
                        <dt className="col-sm-2">Placement</dt>
                        <dd className="col-sm-10">{prize.placement?.number}</dd>
                        <dt className="col-sm-2">Unit</dt>
                        <dd className="col-sm-10">{prize.unit?.name}</dd> {/* Display unit name */}
                        <dt className="col-sm-2">Type</dt>
                        <dd className="col-sm-10">{prize.type}</dd>
                        <dt className="col-sm-2">Amount</dt>
                        <dd className="col-sm-10">{prize.amount}</dd>
                        <dt className="col-sm-2">Description</dt>
                        <dd className="col-sm-10">{prize.description}</dd>
                    </dl>
                </div>
                <div>
                    <Link href={`/poker/prizes/edit?page=${prize.id}`}>Edit</Link> |
                    <Link href="/poker/prizes">Back to List</Link>
                </div>
            </main>
        </div>
    );
}
