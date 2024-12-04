"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import PrizeService from '@/services/PrizeService';
import PlacementService from '@/services/PlacementService';
import { ICreatePrizeDto } from '@/domain/dto/ICreatePrizeDto';
import { IPlacement } from '@/domain/IPlacement';
import Link from 'next/link';

export default function CreatePrize() {
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);
    const [placements, setPlacements] = useState<IPlacement[]>([]);
    const [formData, setFormData] = useState<ICreatePrizeDto>({
        placementId: '',
        type: 'Cash',
        amount: 0,
        name: '',
        description: ''
    });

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
                console.error('Error loading placements:', error);
                setError('Failed to load placements');
            }
        };

        loadPlacements();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const jwt = localStorage.getItem('jwt');
        if (!jwt) return;

        try {
            const response = await PrizeService.create(jwt, {
                ...formData,
                amount: Number(formData.amount)
            });

            if (response.data) {
                router.push('/poker/admin/prizes');
            } else {
                setError('Failed to create prize');
            }
        } catch (error) {
            console.error('Error creating prize:', error);
            setError('An error occurred while creating the prize');
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    return (
        <div className="container">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h1>Create Prize</h1>
                <Link href="/poker/admin/prizes" className="btn btn-secondary">
                    Back to List
                </Link>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            <div className="card">
                <div className="card-body">
                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <label className="form-label">Placement</label>
                            <select
                                className="form-select"
                                name="placementId"
                                value={formData.placementId}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select placement...</option>
                                {placements.map(placement => (
                                    <option key={placement.id} value={placement.id}>
                                        Position #{placement.number} - {placement.tournament?.title}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Prize Type</label>
                            <select
                                className="form-select"
                                name="type"
                                value={formData.type}
                                onChange={handleChange}
                                required
                            >
                                <option value="Cash">Cash</option>
                                <option value="Trophy">Trophy</option>
                                <option value="Ticket">Tournament Ticket</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Prize Name</label>
                            <input
                                type="text"
                                className="form-control"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                maxLength={100}
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Amount</label>
                            <div className="input-group">
                                <span className="input-group-text">$</span>
                                <input
                                    type="number"
                                    className="form-control"
                                    name="amount"
                                    value={formData.amount}
                                    onChange={handleChange}
                                    required
                                    min={0}
                                    step={0.01}
                                />
                            </div>
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Description</label>
                            <textarea
                                className="form-control"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows={3}
                                maxLength={500}
                            />
                        </div>

                        <div className="d-flex gap-2">
                            <button type="submit" className="btn btn-primary">
                                Create Prize
                            </button>
                            <Link href="/poker/admin/prizes" className="btn btn-secondary">
                                Cancel
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}