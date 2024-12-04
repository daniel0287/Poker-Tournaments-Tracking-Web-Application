"use client";

import { IBlindLevel } from "@/domain/IBlindLevel";
import { BlindLevelService } from "@/services/BlindLevelService";
import { useState, useEffect } from "react";
import Link from 'next/link';

export default function AdminBlindLevels() {
    const [blindLevels, setBlindLevels] = useState<IBlindLevel[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedTournament, setSelectedTournament] = useState<string>('');

    useEffect(() => {
        if (selectedTournament) {
            loadBlindLevels(selectedTournament);
        }
    }, [selectedTournament]);

    const loadBlindLevels = async (tournamentId: string) => {
        const jwt = localStorage.getItem('jwt');
        if (!jwt) return;

        try {
            const response = await BlindLevelService.getSchedule(jwt, tournamentId);
            if (response.data) {
                // Sort by level number
                const sortedLevels = response.data.sort((a, b) => a.level - b.level);
                setBlindLevels(sortedLevels);
            }
        } catch (error) {
            console.error('Error:', error);
            setError('Failed to load blind levels');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this blind level?')) return;
        
        const jwt = localStorage.getItem('jwt');
        if (!jwt) return;

        try {
            await BlindLevelService.delete(jwt, id);
            setBlindLevels(prev => prev.filter(level => level.id !== id));
        } catch (error) {
            console.error('Error deleting blind level:', error);
            setError('Failed to delete blind level');
        }
    };

    const formatTime = (date: Date) => {
        return new Date(date).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading && selectedTournament) return (
        <div className="d-flex justify-content-center p-5">
            <div className="spinner-border" role="status">
                <span className="visually-hidden">Loading...</span>
            </div>
        </div>
    );

    return (
        <div className="container">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h1>Blind Levels</h1>
                {selectedTournament && (
                    <Link 
                        href={`/poker/admin/blindlevels/create?tournament=${selectedTournament}`} 
                        className="btn btn-primary"
                    >
                        Add Blind Level
                    </Link>
                )}
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            {/* Tournament Selector */}
            <div className="card mb-4">
                <div className="card-body">
                    <div className="row">
                        <div className="col-md-6">
                            <label className="form-label">Select Tournament</label>
                            <select
                                className="form-select"
                                value={selectedTournament}
                                onChange={(e) => setSelectedTournament(e.target.value)}
                            >
                                <option value="">Choose a tournament...</option>
                                {/* You'll need to fetch and populate tournaments here */}
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            {selectedTournament && (
                <div className="card">
                    <div className="table-responsive">
                        <table className="table table-striped table-hover mb-0">
                            <thead>
                                <tr>
                                    <th>Level</th>
                                    <th>Small Blind</th>
                                    <th>Big Blind</th>
                                    <th>Ante</th>
                                    <th>Start Time</th>
                                    <th>End Time</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {blindLevels.map(level => (
                                    <tr key={level.id}>
                                        <td>{level.level}</td>
                                        <td>{level.smallBlind.toLocaleString()}</td>
                                        <td>{level.bigBlind.toLocaleString()}</td>
                                        <td>{level.ante?.toLocaleString() || '-'}</td>
                                        <td>{formatTime(level.startTime)}</td>
                                        <td>{level.endTime ? formatTime(level.endTime) : '-'}</td>
                                        <td>
                                            <div className="btn-group">
                                                <Link 
                                                    href={`/poker/admin/blindlevels/edit/${level.id}`}
                                                    className="btn btn-sm btn-outline-primary"
                                                >
                                                    Edit
                                                </Link>
                                                <button 
                                                    onClick={() => handleDelete(level.id)}
                                                    className="btn btn-sm btn-outline-danger"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {blindLevels.length === 0 && selectedTournament && (
                                    <tr>
                                        <td colSpan={7} className="text-center">
                                            No blind levels found
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}