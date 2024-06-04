"use client";

import { useState, useEffect, useContext } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import DealerService from "@/services/DealerService";
import { IDealer } from "@/domain/IDealer";
import { AppContext } from "@/state/AppContext";
import Link from 'next/link';

export default function DeleteDealerPage() {
    const [dealer, setDealer] = useState<IDealer | null>(null);
    const [error, setError] = useState<string | null>(null);
    const context = useContext(AppContext);
    const router = useRouter();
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

    const handleDelete = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const storedJwt = localStorage.getItem('jwt');
        if (storedJwt && dealer) {
            try {
                const response = await DealerService.delete(storedJwt, dealer.id);
                if (!response.errors) {
                    router.push('/poker/dealers');
                } else {
                    console.error("Failed to delete dealer:", response.errors);
                    setError(`Failed to delete dealer: ${response.errors.join(", ")}`);
                }
            } catch (err) {
                console.error("Error deleting dealer: ", err);
                setError("An error occurred while deleting dealer.");
            }
        }
    };

    if (error) {
        return <div>{error}</div>;
    }

    if (!dealer) {
        return <div>Loading...</div>;
    }

    return (
        <div className="container">
            <main role="main" className="pb-3">
                <h1>Delete</h1>
                <h3>Are you sure you want to delete this?</h3>
                <div>
                    <h4>Dealer</h4>
                    <hr />
                    <dl className="row">
                        <dt className="col-sm-2">TournamentId</dt>
                        <dd className="col-sm-10">{dealer.tournamentId}</dd>
                        <dt className="col-sm-2">Username</dt>
                        <dd className="col-sm-10">{dealer.username}</dd>
                    </dl>
                    <form onSubmit={handleDelete}>
                        <input type="hidden" name="Id" value={dealer.id} />
                        <button type="submit" className="btn btn-danger">Delete</button> |
                        <Link href="/admin/Dealer">Back to List</Link>
                        <input name="__RequestVerificationToken" type="hidden" value="CfDJ8PSEk8pDmzlCkrmpyr3d8XVPhMZvWIFeEfcz0csEJ8CwaVvcUawqxEUEDQrYhnTj6dR-SOEb7AIfUwsDBrxoLizcB8tUxyE-ys5h73sx_9b9r2CenxSjH2sT5JhIGOVuhMoly89VIpxEACzpUoeYV-RXEaJkr8XDQQYMKnWtN1AYCKQQEcUomAbBlhsqzOn6jQ" />
                    </form>
                </div>
            </main>
        </div>
    );
}
