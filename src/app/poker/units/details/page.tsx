"use client";

import { useState, useEffect, useContext } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import UnitService from "@/services/UnitService";
import { IUnit } from "@/domain/IUnit";
import { AppContext } from "@/state/AppContext";
import Link from 'next/link';

export default function UnitDetailsPage() {
    const [unit, setUnit] = useState<IUnit | null>(null);
    const [error, setError] = useState<string | null>(null);
    const context = useContext(AppContext);
    const searchParams = useSearchParams();
    const id = searchParams.get('page');

    useEffect(() => {
        if (id) {
            const fetchUnit = async () => {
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
            fetchUnit();
        }
    }, [id]);

    if (error) {
        return <div>{error}</div>;
    }

    if (!unit) {
        return <div>Loading...</div>;
    }

    return (
        <div className="container">
            <main role="main" className="pb-3">
                <h1>Details</h1>
                <div>
                    <h4>Unit</h4>
                    <hr />
                    <dl className="row">
                        <dt className="col-sm-2">Name</dt>
                        <dd className="col-sm-10">{unit.name}</dd>
                    </dl>
                </div>
                <div>
                    <Link href={`/poker/units/edit?page=${unit.id}`}>Edit</Link> | 
                    <Link href="/poker/units">Back to List</Link>
                </div>
            </main>
        </div>
    );
}
