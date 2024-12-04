"use client";

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { BlindLevelService } from '@/services/BlindLevelService';
import { IBlindLevel } from '@/domain/IBlindLevel';
import Link from 'next/link';

export default function EditBlindLevel() {
    const router = useRouter();
    const params = useParams();
    const levelId = params.id as string;

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [formData, setFormData] = useState<IBlindLevel>({
        id: '',
        tournamentId: '',
        level: 1,
        smallBlind: 25,
        bigBlind: 50,
        ante: 0,
        startTime: new Date(),
        endTime: undefined
    });

    useEffect(() => {
        const loadBlindLevel = async () => {
            const jwt = localStorage.getItem('jwt');
            if (!jwt) return;

            try {
                const response = await BlindLevelService.getById(jwt, levelId);
                if (response.data) {
                    // Convert dates to local datetime string format for inputs
                    const level = response.data;
                    setFormData({
                        ...level,
                        startTime: new Date(level.startTime),
                        endTime: level.endTime ? new Date(level.endTime) : undefined
                    });
                }
            } catch (error) {
                console.error('Error loading blind level:', error);
                setError('Failed to load blind level');
            } finally {
                setLoading(false);
            }
        };

        loadBlindLevel();
    }, [levelId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const jwt = localStorage.getItem('jwt');
        if (!jwt) return;

        try {
            const response = await BlindLevelService.update(jwt, levelId, formData);
            if (response.data) {
                router.push('/poker/admin/blindlevels');
            } else {
                setError('Failed to update blind level');
            }
        } catch (error) {
            console.error('Error updating blind level:', error);
            setError('An error occurred while updating the blind level');
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'number' ? Number(value) : value
        }));
    };

    const formatDateTimeForInput = (date: Date) => {
        return new Date(date).toISOString().slice(0, 16);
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
                <h1>Edit Blind Level</h1>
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
                                    value={formData.ante || 0}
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
                                    value={formatDateTimeForInput(formData.startTime)}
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
                                    value={formData.endTime ? formatDateTimeForInput(formData.endTime) : ''}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="d-flex gap-2">
                            <button type="submit" className="btn btn-primary">
                                Save Changes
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