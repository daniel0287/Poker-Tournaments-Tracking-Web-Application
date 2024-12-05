"use client";

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import UserInTournamentService from '@/services/UserInTournamentService';
import TableService from '@/services/TableService';
import { IUserInTournament } from '@/domain/IUserInTournament';
import { ITable } from '@/domain/ITable';
import Link from 'next/link';
import { TournamentHubService } from '@/services/TournamentHubService';

export default function EditUserInTournament() {
    const router = useRouter();
    const params = useParams();
    const registrationId = params.id as string;

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [tables, setTables] = useState<ITable[]>([]);
    const [formData, setFormData] = useState<IUserInTournament>({
        id: '',
        tournamentId: '',
        appUserId: '',
        tableId: '',
        chipCount: 0,
        tablePosition: 0,
        isActive: true,
        registeredAt: new Date(),
        eliminatedAt: undefined,
        finalPosition: undefined,
        prizeWon: undefined,
        rebuyCount: 0,
        hasAddOn: false
    });

    const handleElimination = async () => {
        if (!confirm('Are you sure you want to eliminate this player?')) return;

    try {
        const jwt = localStorage.getItem('jwt');
        if (!jwt) return;

        // Initialize tournament hub if needed
        await TournamentHubService.initialize(jwt);
        await TournamentHubService.joinTournament(formData.tournamentId);

        // Get remaining active players for position calculation
        const playersResponse = await UserInTournamentService.getAll(jwt);
        const activePlayers = playersResponse.data?.filter(p => 
            p.tournamentId === formData.tournamentId && 
            p.isActive
        ) || [];

        const finalPosition = activePlayers.length;

        // Eliminate via SignalR
        await TournamentHubService.eliminatePlayer(
            formData.tournamentId,
            formData.appUserId,
            finalPosition
        );

        router.push('/poker/admin/userintournaments');
    } catch (error) {
        console.error('Error eliminating player:', error);
        setError('Failed to eliminate player');
    }
    };

    useEffect(() => {
        const loadData = async () => {
            const jwt = localStorage.getItem('jwt');
            if (!jwt) return;

            try {
                const [registrationResponse, tablesResponse] = await Promise.all([
                    UserInTournamentService.getById(jwt, registrationId),
                    TableService.getAll(jwt)
                ]);

                if (registrationResponse.data) {
                    setFormData(registrationResponse.data);
                }

                if (tablesResponse.data) {
                    // Filter tables for the specific tournament
                    const tournamentTables = tablesResponse.data.filter(
                        table => table.tournamentId === registrationResponse.data?.tournamentId
                    );
                    setTables(tournamentTables);
                }
            } catch (error) {
                console.error('Error loading data:', error);
                setError('Failed to load registration data');
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [registrationId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const jwt = localStorage.getItem('jwt');
        if (!jwt) return;
    
        try {
            const updatedFormData = {
                ...formData,
                eliminatedAt: formData.isActive 
                    ? undefined 
                    : formData.eliminatedAt 
                        ? new Date(formData.eliminatedAt)
                        : new Date()
            };
    
            const response = await UserInTournamentService.update(jwt, registrationId, updatedFormData);
            if (response.data) {
                router.push('/poker/admin/userintournaments');
            } else {
                setError('Failed to update registration');
            }
        } catch (error) {
            console.error('Error updating registration:', error);
            setError('An error occurred while updating the registration');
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
                <h1>Edit Player Registration</h1>
                <Link href="/poker/admin/userintournaments" className="btn btn-secondary">
                    Back to List
                </Link>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            <div className="card">
                <div className="card-body">
                    <form onSubmit={handleSubmit}>
                        <div className="row mb-3">
                            <div className="col-md-6">
                                <label className="form-label">Table</label>
                                <select
                                    className="form-select"
                                    name="tableId"
                                    value={formData.tableId || ''}
                                    onChange={handleChange}
                                >
                                    <option value="">No Table</option>
                                    {tables.map(table => (
                                        <option key={table.id} value={table.id}>
                                            Table #{table.number}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="col-md-6">
                                <label className="form-label">Table Position</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    name="tablePosition"
                                    value={formData.tablePosition || ''}
                                    onChange={handleChange}
                                    min={1}
                                    max={10}
                                />
                            </div>
                        </div>

                        <div className="row mb-3">
                            <div className="col-md-6">
                                <label className="form-label">Chip Count</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    name="chipCount"
                                    value={formData.chipCount || ''}
                                    onChange={handleChange}
                                    min={0}
                                />
                            </div>

                            <div className="col-md-6">
                                <label className="form-label">Final Position</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    name="finalPosition"
                                    value={formData.finalPosition || ''}
                                    onChange={handleChange}
                                    min={1}
                                />
                            </div>
                        </div>

                        <div className="row mb-3">
                            <div className="col-md-6">
                                <label className="form-label">Prize Won</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    name="prizeWon"
                                    value={formData.prizeWon || ''}
                                    onChange={handleChange}
                                    min={0}
                                    step={0.01}
                                />
                            </div>

                            <div className="col-md-6">
                                <label className="form-label">Rebuys</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    name="rebuyCount"
                                    value={formData.rebuyCount}
                                    onChange={handleChange}
                                    min={0}
                                />
                            </div>
                        </div>

                        <div className="mb-3 form-check">
                            <input
                                type="checkbox"
                                className="form-check-input"
                                id="hasAddOn"
                                name="hasAddOn"
                                checked={formData.hasAddOn}
                                onChange={handleChange}
                            />
                            <label className="form-check-label" htmlFor="hasAddOn">
                                Has Add-on
                            </label>
                        </div>

                        <div className="mb-3 form-check">
                            <input
                                type="checkbox"
                                className="form-check-input"
                                id="isActive"
                                name="isActive"
                                checked={formData.isActive}
                                onChange={handleChange}
                            />
                            <label className="form-check-label" htmlFor="isActive">
                                Player is Active
                            </label>
                        </div>
                        
                        <div className="d-flex gap-2">
                            <button type="submit" className="btn btn-primary">
                                Save Changes
                            </button>
                            <button 
                                type="button" 
                                className="btn btn-danger"
                                onClick={handleElimination}
                                disabled={!formData.isActive}
                            >
                                Eliminate Player
                            </button>
                            <Link href="/poker/admin/userintournaments" className="btn btn-secondary">
                                Cancel
                            </Link>
                        </div>

                        <div className="d-flex gap-2">
                            <button type="submit" className="btn btn-primary">
                                Save Changes
                            </button>
                            <Link href="/poker/admin/userintournaments" className="btn btn-secondary">
                                Cancel
                            </Link>
                        </div>
                    </form>
                </div>
            </div>

            {formData.eliminatedAt && (
                <div className="card mt-3">
                    <div className="card-body">
                        <div className="text-muted">
                            Eliminated at: {new Date(formData.eliminatedAt).toLocaleString()}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}