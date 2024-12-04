"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import LocationService from '@/services/LocationService';
import { ICreateLocationDto } from '@/domain/dto/ICreateLocationDto';
import Link from 'next/link';

export default function CreateLocation() {
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);
    const [formData, setFormData] = useState<ICreateLocationDto>({
        venueName: '',
        address: '',
        phoneNumber: '',
        maxTables: 1
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const jwt = localStorage.getItem('jwt');
        if (!jwt) return;

        try {
            const locationDto: ICreateLocationDto = {
                ...formData,
                maxTables: Number(formData.maxTables)
            };

            const response = await LocationService.create(jwt, locationDto);
            if (response.data) {
                router.push('/poker/admin/locations');
            } else {
                setError('Failed to create location');
            }
        } catch (error) {
            console.error('Error creating location:', error);
            setError('An error occurred while creating the location');
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    return (
        <div className="container">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h1>Create Location</h1>
                <Link href="/poker/admin/locations" className="btn btn-secondary">
                    Back to List
                </Link>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            <div className="card">
                <div className="card-body">
                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <label className="form-label">Venue Name</label>
                            <input
                                type="text"
                                className="form-control"
                                name="venueName"
                                value={formData.venueName}
                                onChange={handleChange}
                                required
                                minLength={2}
                                maxLength={100}
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Address</label>
                            <input
                                type="text"
                                className="form-control"
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                required
                                maxLength={200}
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Phone Number</label>
                            <input
                                type="tel"
                                className="form-control"
                                name="phoneNumber"
                                value={formData.phoneNumber}
                                onChange={handleChange}
                                required
                                pattern="[0-9+\-\s()]+"
                                maxLength={20}
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Maximum Tables</label>
                            <input
                                type="number"
                                className="form-control"
                                name="maxTables"
                                value={formData.maxTables}
                                onChange={handleChange}
                                required
                                min={1}
                                max={100}
                            />
                        </div>

                        <div className="d-flex gap-2">
                            <button type="submit" className="btn btn-primary">
                                Create Location
                            </button>
                            <Link href="/poker/admin/locations" className="btn btn-secondary">
                                Cancel
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}