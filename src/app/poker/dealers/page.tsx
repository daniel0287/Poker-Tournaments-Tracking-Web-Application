"use client"

import { IDealer } from "@/domain/IDealer";
import DealerService from "@/services/DealerService";
import { useContext, useEffect, useState } from "react";

export default function Dealers() {
    const [dealers, setDealers] = useState<IDealer[]>([]);

    useEffect(() => {
        const fetchDealers = async () => {
            try {
                const storedJwtResponse = localStorage.getItem('jwtResponse');
                if (storedJwtResponse) {
                    const jwtResponse = JSON.parse(storedJwtResponse);
                    const data = await DealerService.getAll(jwtResponse.jwt);
                    if (data.data) {
                        setDealers(data.data);
                    } else {
                        console.error('Failed to fetch dealers:', data.errors);
                    }
                }
            } catch (error) {
                console.error('Failed to fetch dealers:', error);
            }
        };

        fetchDealers();
    }, []);

    return (
        <>
            <h1>Dealers</h1>

            <p>
                <a href="/poker/dealers/create">Create New</a>
            </p>
            <table className="table">
                <thead>
                    <tr>
                        <th>TournamentId</th>
                        <th>Username</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    {dealers.map((item) => (
                        <tr key={item.id}>
                            <td>{item.tournamentId}</td>
                            <td>{item.username}</td>
                            <td></td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </>
    );
}
