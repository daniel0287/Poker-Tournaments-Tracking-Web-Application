"use client";

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { BlindLevelService } from '@/services/BlindLevelService';
import Link from 'next/link';

export default function CreateBlindLevel() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const tournamentId = searchParams.get('tournament');

    const [error, setError] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        level: 1,
        smallBlind: 25,
        bigBlind: 50,
        ante: 0,
        startTime: '',
        endTime: '',
    });

    useEffect(() => {
        if (!tournamentId) {
            setError('Tournament ID is required');
            return;
        }
    }, [tournamentId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!tournamentId) return;

        const jwt = localStorage.getItem('jwt');
        if (!jwt) return;

        try {
            // Convert form data to proper types
            const blindLevelData = {
                ...formData,
                tournamentId,
                startTime: new Date(formData.startTime),
                endTime: formData.endTime ? new Date(formData.endTime) : undefined
            };

            const response = await BlindLevelService.create(jwt, blindLevelData);
            if (response.data) {
                router.push('/poker/admin/blindlevels');
            } else {
                setError('Failed to create blind level');
            }
        } catch (error) {
            console.error('Error creating blind level:', error);
            setError('An error occurred while creating the blind level');
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'number' ? Number(value) : value
        }));
    };

    return (
        <div className="container">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h1>Create Blind Level</h1>
                <Link href="/poker/admin/blindlevels" className="btn btn-secondary">
                    Back to List
                </Link>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            <div className="card">
                <div className="card-body">
                    <form onSubmit={handleSubmit}>
                        <div className="row mb-3">
                            <div className="col-md-6">
                                <label className="form-label">Level Number</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    name="level"
                                    value={formData.level}
                                    onChange={handleChange}
                                    required
                                    min={1}
                                />
                            </div>
                        </div>

                        <div className="row mb-3">
                            <div className="col-md-4">
                                <label className="form-label">Small Blind</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    name="smallBlind"
                                    value={formData.smallBlind}
                                    onChange={handleChange}
                                    required
                                    min={1}
                                />
                            </div>

                            <div className="col-md-4">
                                <label className="form-label">Big Blind</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    name="bigBlind"
                                    value={formData.bigBlind}
                                    onChange={handleChange}
                                    required
                                    min={1}
                                />
                            </div>

                            <div className="col-md-4">
                                <label className="form-label">Ante (optional)</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    name="ante"
                                    value={formData.ante}
                                    onChange={handleChange}
                                    min={0}
                                />
                            </div>
                        </div>

                        <div className="row mb-3">
                            <div className="col-md-6">
                                <label className="form-label">Start Time</label>
                                <input
                                    type="datetime-local"
                                    className="form-control"
                                    name="startTime"
                                    value={formData.startTime}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="col-md-6">
                                <label className="form-label">End Time (optional)</label>
                                <input
                                    type="datetime-local"
                                    className="form-control"
                                    name="endTime"
                                    value={formData.endTime}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="d-flex gap-2">
                            <button type="submit" className="btn btn-primary">
                                Create Blind Level
                            </button>
                            <Link href="/poker/admin/blindlevels" className="btn btn-secondary">
                                Cancel
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}