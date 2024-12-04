"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import PlacementService from '@/services/PlacementService';
import TournamentService from '@/services/TournamentService';
import { ITournament } from '@/domain/ITournament';
import { ICreatePlacementDto } from '@/domain/dto/ICreatePlacementDto';
import Link from 'next/link';

export default function CreatePlacement() {
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);
    const [tournaments, setTournaments] = useState<ITournament[]>([]);
    const [formData, setFormData] = useState<ICreatePlacementDto>({
        tournamentId: '',
        number: 1,
        percentageOfPrizePool: 0
    });

    useEffect(() => {
        const loadTournaments = async () => {
            const jwt = localStorage.getItem('jwt');
            if (!jwt) return;

            try {
                const response = await TournamentService.getAll(jwt);
                if (response.data) {
                    setTournaments(response.data);
                }
            } catch (error) {
                console.error('Error loading tournaments:', error);
                setError('Failed to load tournaments');
            }
        };

        loadTournaments();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const jwt = localStorage.getItem('jwt');
        if (!jwt) return;

        try {
            const placementDto: ICreatePlacementDto = {
                tournamentId: formData.tournamentId,
                number: Number(formData.number),
                percentageOfPrizePool: Number(formData.percentageOfPrizePool)
            };

            const response = await PlacementService.create(jwt, placementDto);
            if (response.data) {
                router.push('/poker/admin/placements');
            } else {
                setError('Failed to create placement');
            }
        } catch (error) {
            console.error('Error creating placement:', error);
            setError('An error occurred while creating the placement');
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    return (
        <div className="container">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h1>Create Prize Placement</h1>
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
                                Create Placement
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