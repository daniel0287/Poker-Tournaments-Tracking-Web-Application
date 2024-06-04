"use client";

import { useState, useEffect, useContext } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import PrizeService from "@/services/PrizeService";
import { IPrize } from "@/domain/IPrize";
import { AppContext } from "@/state/AppContext";
import Link from 'next/link';

export default function DeletePrizePage() {
    const [prize, setPrize] = useState<IPrize | null>(null);
    const [error, setError] = useState<string | null>(null);
    const context = useContext(AppContext);
    const router = useRouter();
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

    const handleDelete = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const storedJwt = localStorage.getItem('jwt');
        if (storedJwt && prize) {
            try {
                const response = await PrizeService.delete(storedJwt, prize.id);
                if (!response.errors) {
                    router.push('/poker/admin/prizes');
                } else {
                    console.error("Failed to delete prize:", response.errors);
                    setError(`Failed to delete prize: ${response.errors.join(", ")}`);
                }
            } catch (err) {
                console.error("Error deleting prize: ", err);
                setError("An error occurred while deleting prize.");
            }
        }
    };

    if (error) {
        return <div>{error}</div>;
    }

    if (!prize) {
        return <div>Loading...</div>;
    }

    return (
        <div className="container">
            <main role="main" className="pb-3">
                <h1>Delete</h1>
                <h3>Are you sure you want to delete this?</h3>
                <div>
                    <h4>Prize</h4>
                    <hr />
                    <dl className="row">
                        <dt className="col-sm-2">Name</dt>
                        <dd className="col-sm-10">{prize.name}</dd>
                        <dt className="col-sm-2">Placement</dt>
                        <dd className="col-sm-10">{prize.placementId}</dd>
                        <dt className="col-sm-2">Type</dt>
                        <dd className="col-sm-10">{prize.type}</dd>
                        <dt className="col-sm-2">Amount</dt>
                        <dd className="col-sm-10">{prize.amount}</dd>
                        <dt className="col-sm-2">Description</dt>
                        <dd className="col-sm-10">{prize.description}</dd>
                    </dl>
                    <form onSubmit={handleDelete}>
                        <input type="hidden" name="Id" value={prize.id} />
                        <button type="submit" className="btn btn-danger">Delete</button> |
                        <Link href="/poker/admin/prizes">Back to List</Link>
                        <input name="__RequestVerificationToken" type="hidden" value="CfDJ8PSEk8pDmzlCkrmpyr3d8XVPhMZvWIFeEfcz0csEJ8CwaVvcUawqxEUEDQrYhnTj6dR-SOEb7AIfUwsDBrxoLizcB8tUxyE-ys5h73sx_9b9r2CenxSjH2sT5JhIGOVuhMoly89VIpxEACzpUoeYV-RXEaJkr8XDQQYMKnWtN1AYCKQQEcUomAbBlhsqzOn6jQ" />
                    </form>
                </div>
            </main>
        </div>
    );
}
