"use client";

import { ITournamentType, BlindStructure } from "@/domain/ITournamentType";
import TournamentTypeService from "@/services/TournamentTypeService";
import { useEffect, useState } from "react";
import Link from 'next/link';

export default function AdminTournamentTypes() {
    const [tournamentTypes, setTournamentTypes] = useState<ITournamentType[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadTournamentTypes = async () => {
            const jwt = localStorage.getItem('jwt');
            if (!jwt) return;

            try {
                const response = await TournamentTypeService.getAll(jwt);
                if (response.data) {
                    setTournamentTypes(response.data);
                }
            } catch (error) {
                console.error('Error:', error);
                setError('Failed to load tournament types');
            } finally {
                setLoading(false);
            }
        };

        loadTournamentTypes();
    }, []);

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this tournament type? This will affect all tournaments using this type.')) return;
        
        const jwt = localStorage.getItem('jwt');
        if (!jwt) return;

        try {
            await TournamentTypeService.delete(jwt, id);
            setTournamentTypes(prev => prev.filter(tt => tt.id !== id));
        } catch (error) {
            console.error('Error deleting tournament type:', error);
            setError('Failed to delete tournament type');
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
                <h1>Tournament Types</h1>
                <Link href="/poker/admin/tournamenttypes/create" className="btn btn-primary">
                    Create New Tournament Type
                </Link>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            <div className="card">
                <div className="table-responsive">
                    <table className="table table-striped table-hover mb-0">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Players/Table</th>
                                <th>Level Length</th>
                                <th>Structure</th>
                                <th>Starting Chips</th>
                                <th>Break Details</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tournamentTypes.map(type => (
                                <tr key={type.id}>
                                    <td>{type.name}</td>
                                    <td>{type.playersPerTable}</td>
                                    <td>{type.levelLength} minutes</td>
                                    <td>{type.blindStructure}</td>
                                    <td>{type.startingChips?.toLocaleString() || '-'}</td>
                                    <td>
                                        Every {type.breakEveryXLevels} levels
                                        <br/>
                                        ({type.breakTime} minutes)
                                    </td>
                                    <td>
                                        <div className="btn-group">
                                            <Link 
                                                href={`/poker/admin/tournamenttypes/edit/${type.id}`}
                                                className="btn btn-sm btn-outline-primary"
                                            >
                                                Edit
                                            </Link>
                                            <button 
                                                onClick={() => handleDelete(type.id)}
                                                className="btn btn-sm btn-outline-danger"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {tournamentTypes.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="text-center">
                                        No tournament types found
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