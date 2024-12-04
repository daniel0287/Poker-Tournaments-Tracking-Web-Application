"use client";

import { IPlacement } from "@/domain/IPlacement";
import PlacementService from "@/services/PlacementService";
import { useEffect, useState } from "react";
import Link from 'next/link';

export default function AdminPlacements() {
    const [placements, setPlacements] = useState<IPlacement[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadPlacements = async () => {
            const jwt = localStorage.getItem('jwt');
            if (!jwt) return;

            try {
                const response = await PlacementService.getAll(jwt);
                if (response.data) {
                    setPlacements(response.data);
                }
            } catch (error) {
                console.error('Error:', error);
                setError('Failed to load placements');
            } finally {
                setLoading(false);
            }
        };

        loadPlacements();
    }, []);

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this placement? This will also delete associated prizes.')) return;
        
        const jwt = localStorage.getItem('jwt');
        if (!jwt) return;

        try {
            await PlacementService.delete(jwt, id);
            setPlacements(prev => prev.filter(p => p.id !== id));
        } catch (error) {
            console.error('Error deleting placement:', error);
            setError('Failed to delete placement');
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
                <h1>Prize Placements</h1>
                <Link href="/poker/admin/placements/create" className="btn btn-primary">
                    Create New Placement
                </Link>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            <div className="card">
                <div className="table-responsive">
                    <table className="table table-striped table-hover mb-0">
                        <thead>
                            <tr>
                                <th>Tournament</th>
                                <th>Position</th>
                                <th>Prize Pool %</th>
                                <th>Number of Prizes</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {placements.map(placement => (
                                <tr key={placement.id}>
                                    <td>{placement.tournament?.title}</td>
                                    <td>{placement.number}</td>
                                    <td>{placement.percentageOfPrizePool}%</td>
                                    <td>{placement.prizes?.length || 0}</td>
                                    <td>
                                        <div className="btn-group">
                                            <Link 
                                                href={`/poker/admin/placements/edit/${placement.id}`}
                                                className="btn btn-sm btn-outline-primary"
                                            >
                                                Edit
                                            </Link>
                                            <button 
                                                onClick={() => handleDelete(placement.id)}
                                                className="btn btn-sm btn-outline-danger"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {placements.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="text-center">
                                        No placements found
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