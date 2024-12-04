"use client";

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import TournamentTypeService from '@/services/TournamentTypeService';
import { ITournamentType, BlindStructure } from '@/domain/ITournamentType';
import Link from 'next/link';

export default function EditTournamentType() {
    const router = useRouter();
    const params = useParams();
    const typeId = params.id as string;

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [formData, setFormData] = useState<ITournamentType>({
        id: '',
        name: '',
        playersPerTable: 9,
        levelLength: 20,
        bbAnte: false,
        startingChips: 20000,
        breakTime: '15',
        breakEveryXLevels: 6,
        blindStructure: BlindStructure.Regular
    });

    useEffect(() => {
        const loadTournamentType = async () => {
            const jwt = localStorage.getItem('jwt');
            if (!jwt) return;

            try {
                const response = await TournamentTypeService.getById(jwt, typeId);
                if (response.data) {
                    setFormData(response.data);
                }
            } catch (error) {
                console.error('Error loading tournament type:', error);
                setError('Failed to load tournament type');
            } finally {
                setLoading(false);
            }
        };

        loadTournamentType();
    }, [typeId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const jwt = localStorage.getItem('jwt');
        if (!jwt) return;

        try {
            const response = await TournamentTypeService.update(jwt, typeId, formData);
            if (response.data) {
                router.push('/poker/admin/tournamenttypes');
            } else {
                setError('Failed to update tournament type');
            }
        } catch (error) {
            console.error('Error updating tournament type:', error);
            setError('An error occurred while updating the tournament type');
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' 
                ? (e.target as HTMLInputElement).checked 
                : type === 'number' 
                    ? Number(value) 
                    : value
        }));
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
                <h1>Edit Tournament Type</h1>
                <Link href="/poker/admin/tournamenttypes" className="btn btn-secondary">
                    Back to List
                </Link>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            <div className="card">
                <div className="card-body">
                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <label className="form-label">Name</label>
                            <input
                                type="text"
                                className="form-control"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="row mb-3">
                            <div className="col-md-6">
                                <label className="form-label">Players per Table</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    name="playersPerTable"
                                    value={formData.playersPerTable}
                                    onChange={handleChange}
                                    required
                                    min={2}
                                    max={10}
                                />
                            </div>

                            <div className="col-md-6">
                                <label className="form-label">Level Length (minutes)</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    name="levelLength"
                                    value={formData.levelLength}
                                    onChange={handleChange}
                                    required
                                    min={1}
                                />
                            </div>
                        </div>

                        <div className="row mb-3">
                            <div className="col-md-6">
                                <label className="form-label">Starting Chips</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    name="startingChips"
                                    value={formData.startingChips}
                                    onChange={handleChange}
                                    required
                                    min={1000}
                                />
                            </div>

                            <div className="col-md-6">
                                <label className="form-label">Blind Structure</label>
                                <select
                                    className="form-select"
                                    name="blindStructure"
                                    value={formData.blindStructure}
                                    onChange={handleChange}
                                    required
                                >
                                    {Object.values(BlindStructure).map(structure => (
                                        <option key={structure} value={structure}>
                                            {structure}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="row mb-3">
                            <div className="col-md-6">
                                <label className="form-label">Break Time (minutes)</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    name="breakTime"
                                    value={formData.breakTime}
                                    onChange={handleChange}
                                    required
                                    min={5}
                                />
                            </div>

                            <div className="col-md-6">
                                <label className="form-label">Break Every X Levels</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    name="breakEveryXLevels"
                                    value={formData.breakEveryXLevels}
                                    onChange={handleChange}
                                    required
                                    min={1}
                                />
                            </div>
                        </div>

                        <div className="mb-3 form-check">
                            <input
                                type="checkbox"
                                className="form-check-input"
                                id="bbAnte"
                                name="bbAnte"
                                checked={formData.bbAnte}
                                onChange={handleChange}
                            />
                            <label className="form-check-label" htmlFor="bbAnte">
                                Use Big Blind Ante
                            </label>
                        </div>

                        <div className="d-flex gap-2">
                            <button type="submit" className="btn btn-primary">
                                Save Changes
                            </button>
                            <Link href="/poker/admin/tournamenttypes" className="btn btn-secondary">
                                Cancel
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}