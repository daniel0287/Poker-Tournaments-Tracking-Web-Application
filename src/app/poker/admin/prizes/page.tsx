"use client";

import { IPrize } from "@/domain/IPrize";
import PrizeService from "@/services/PrizeService";
import { useEffect, useState } from "react";
import Link from 'next/link';

export default function AdminPrizes() {
    const [prizes, setPrizes] = useState<IPrize[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadPrizes = async () => {
            const jwt = localStorage.getItem('jwt');
            if (!jwt) return;

            try {
                const response = await PrizeService.getAll(jwt);
                if (response.data) {
                    setPrizes(response.data);
                }
            } catch (error) {
                console.error('Error:', error);
                setError('Failed to load prizes');
            } finally {
                setLoading(false);
            }
        };

        loadPrizes();
    }, []);

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this prize?')) return;
        
        const jwt = localStorage.getItem('jwt');
        if (!jwt) return;

        try {
            await PrizeService.delete(jwt, id);
            setPrizes(prev => prev.filter(p => p.id !== id));
        } catch (error) {
            console.error('Error deleting prize:', error);
            setError('Failed to delete prize');
        }
    };

    if (loading) return (
        <div className="d-flex justify-content-center p-5">
            <div className="spinner-border" role="status">
                <span className="visually-hidden">Loading...</span>
            </div>
        </div>
    );

    return (
        <div className="container">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h1>Prizes</h1>
                <Link href="/poker/admin/prizes/create" className="btn btn-primary">
                    Create New Prize
                </Link>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            <div className="card">
                <div className="table-responsive">
                    <table className="table table-striped table-hover mb-0">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Type</th>
                                <th>Amount</th>
                                <th>Placement</th>
                                <th>Description</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {prizes.map(prize => (
                                <tr key={prize.id}>
                                    <td>{prize.name}</td>
                                    <td>{prize.type}</td>
                                    <td>${prize.amount.toLocaleString()}</td>
                                    <td>#{prize.placement?.number}</td>
                                    <td>{prize.description}</td>
                                    <td>
                                        <div className="btn-group">
                                            <Link 
                                                href={`/poker/admin/prizes/edit/${prize.id}`}
                                                className="btn btn-sm btn-outline-primary"
                                            >
                                                Edit
                                            </Link>
                                            <button 
                                                onClick={() => handleDelete(prize.id)}
                                                className="btn btn-sm btn-outline-danger"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {prizes.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="text-center">
                                        No prizes found
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}