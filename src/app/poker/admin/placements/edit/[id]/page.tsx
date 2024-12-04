"use client";

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import PlacementService from '@/services/PlacementService';
import TournamentService from '@/services/TournamentService';
import { IPlacement } from '@/domain/IPlacement';
import { ITournament } from '@/domain/ITournament';
import Link from 'next/link';

export default function EditPlacement() {
    const router = useRouter();
    const params = useParams();
    const placementId = params.id as string;

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [tournaments, setTournaments] = useState<ITournament[]>([]);
    const [formData, setFormData] = useState<IPlacement>({
        id: '',
        tournamentId: '',
        number: 1,
        percentageOfPrizePool: 0,
        prizes: []
    });

    useEffect(() => {
        const loadData = async () => {
            const jwt = localStorage.getItem('jwt');
            if (!jwt) return;

            try {
                const [placementResponse, tournamentsResponse] = await Promise.all([
                    PlacementService.getById(jwt, placementId),
                    TournamentService.getAll(jwt)
                ]);

                if (placementResponse.data) {
                    setFormData(placementResponse.data);
                }
                if (tournamentsResponse.data) {
                    setTournaments(tournamentsResponse.data);
                }
            } catch (error) {
                console.error('Error loading data:', error);
                setError('Failed to load placement data');
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [placementId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const jwt = localStorage.getItem('jwt');
        if (!jwt) return;

        try {
            const response = await PlacementService.update(jwt, placementId, {
                ...formData,
                number: Number(formData.number),
                percentageOfPrizePool: Number(formData.percentageOfPrizePool)
            });

            if (response.data) {
                router.push('/poker/admin/placements');
            } else {
                setError('Failed to update placement');
            }
        } catch (error) {
            console.error('Error updating placement:', error);
            setError('An error occurred while updating the placement');
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div className="container">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h1>Edit Prize Placement</h1>
                <Link href="/poker/admin/placements" className="btn btn-secondary">
                    Back to List
                </Link>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            <div className="card">
                <div className="card-body">
                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <label className="form-label">Tournament</label>
                            <select
                                className="form-select"
                                name="tournamentId"
                                value={formData.tournamentId}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select tournament...</option>
                                {tournaments.map(tournament => (
                                    <option key={tournament.id} value={tournament.id}>
                                        {tournament.title}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Position</label>
                            <input
                                type="number"
                                className="form-control"
                                name="number"
                                value={formData.number}
                                onChange={handleChange}
                                required
                                min={1}
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Prize Pool Percentage</label>
                            <div className="input-group">
                                <input
                                    type="number"
                                    className="form-control"
                                    name="percentageOfPrizePool"
                                    value={formData.percentageOfPrizePool}
                                    onChange={handleChange}
                                    required
                                    min={0}
                                    max={100}
                                    step={0.1}
                                />
                                <span className="input-group-text">%</span>
                            </div>
                        </div>

                        <div className="d-flex gap-2">
                            <button type="submit" className="btn btn-primary">
                                Save Changes
                            </button>
                            <Link href="/poker/admin/placements" className="btn btn-secondary">
                                Cancel
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}