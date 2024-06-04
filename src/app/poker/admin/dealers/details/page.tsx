"use client";

import { useState, useEffect, useContext } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import DealerService from "@/services/DealerService";
import { IDealer } from "@/domain/IDealer";
import { AppContext } from "@/state/AppContext";
import Link from 'next/link';

export default function DealerDetailsPage() {
    const [dealer, setDealer] = useState<IDealer | null>(null);
    const [error, setError] = useState<string | null>(null);
    const context = useContext(AppContext);
    const searchParams = useSearchParams();
    const id = searchParams.get('page');

    useEffect(() => {
        if (id) {
            const fetchDealer = async () => {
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
            fetchDealer();
        }
    }, [id]);

    if (error) {
        return <div>{error}</div>;
    }

    if (!dealer) {
        return <div>Loading...</div>;
    }

    return (
        <div className="container">
            <main role="main" className="pb-3">
                <h1>Details</h1>
                <div>
                    <h4>Dealer</h4>
                    <hr />
                    <dl className="row">
                        <dt className="col-sm-2">TournamentId</dt>
                        <dd className="col-sm-10">{dealer.tournamentId}</dd>
                        <dt className="col-sm-2">Username</dt>
                        <dd className="col-sm-10">{dealer.username}</dd>
                    </dl>
                </div>
                <div>
                    <Link href={`/poker/dealers/edit?page=${dealer.id}`}>Edit</Link> |
                    <Link href="/poker/dealers">Back to List</Link>
                </div>
            </main>
        </div>
    );
}
