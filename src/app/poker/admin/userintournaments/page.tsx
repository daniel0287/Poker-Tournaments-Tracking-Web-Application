"use client";

import { IUserInTournament } from "@/domain/IUserInTournament";
import { useState, useEffect } from "react";
import UserInTournamentService from "@/services/UserInTournamentService";
import Link from 'next/link';

export default function AdminUserInTournaments() {
    const [registrations, setRegistrations] = useState<IUserInTournament[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filters, setFilters] = useState({
        tournament: '',
        player: '',
        status: 'all'
    });

    useEffect(() => {
        loadRegistrations();
    }, []);

    const loadRegistrations = async () => {
        const jwt = localStorage.getItem('jwt');
        if (!jwt) return;

        try {
            const response = await UserInTournamentService.getAll(jwt);
            if (response.data) {
                setRegistrations(response.data);
            } else {
                setError('Failed to load registrations');
            }
        } catch (error) {
            console.error('Error:', error);
            setError('Failed to load registrations');
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (registration: IUserInTournament, isActive: boolean) => {
        const jwt = localStorage.getItem('jwt');
        if (!jwt) return;
    
        try {
            const updatedRegistration = {
                ...registration,
                isActive,
                eliminatedAt: isActive ? undefined : new Date()
            };
    
            const response = await UserInTournamentService.update(jwt, registration.id, updatedRegistration);
            if (response.data) {
                await loadRegistrations();
            }
        } catch (error) {
            console.error('Error updating status:', error);
            setError('Failed to update player status');
        }
    };

    const filteredRegistrations = registrations.filter(reg => {
        const matchesTournament = filters.tournament 
            ? reg.tournament?.title.toLowerCase().includes(filters.tournament.toLowerCase())
            : true;
        const matchesPlayer = filters.player
            ? `${reg.appUser?.firstName} ${reg.appUser?.lastName}`.toLowerCase().includes(filters.player.toLowerCase())
            : true;
        const matchesStatus = filters.status === 'all'
            ? true
            : filters.status === 'active' ? reg.isActive : !reg.isActive;
        
        return matchesTournament && matchesPlayer && matchesStatus;
    });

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
                <h1>Tournament Players</h1>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            {/* Filters */}
            <div className="card mb-4">
                <div className="card-body">
                    <div className="row g-3">
                        <div className="col-md-4">
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Search tournaments..."
                                value={filters.tournament}
                                onChange={e => setFilters(prev => ({ ...prev, tournament: e.target.value }))}
                            />
                        </div>
                        <div className="col-md-4">
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Search players..."
                                value={filters.player}
                                onChange={e => setFilters(prev => ({ ...prev, player: e.target.value }))}
                            />
                        </div>
                        <div className="col-md-4">
                            <select
                                className="form-select"
                                value={filters.status}
                                onChange={e => setFilters(prev => ({ ...prev, status: e.target.value }))}
                            >
                                <option value="all">All Statuses</option>
                                <option value="active">Active</option>
                                <option value="eliminated">Eliminated</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            <div className="card">
                <div className="table-responsive">
                    <table className="table table-striped table-hover mb-0">
                        <thead>
                            <tr>
                                <th>Tournament</th>
                                <th>Player</th>
                                <th>Table</th>
                                <th>Position</th>
                                <th>Chips</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredRegistrations.map(registration => (
                                <tr key={registration.id}>
                                    <td>{registration.tournament?.title}</td>
                                    <td>
                                        {registration.appUser?.firstName} {registration.appUser?.lastName}
                                    </td>
                                    <td>{registration.table?.number || '-'}</td>
                                    <td>{registration.finalPosition || registration.tablePosition || '-'}</td>
                                    <td>{registration.chipCount?.toLocaleString() || '-'}</td>
                                    <td>
                                        <span className={`badge bg-${registration.isActive ? 'success' : 'danger'}`}>
                                            {registration.isActive ? 'Active' : 'Eliminated'}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="btn-group">
                                            <Link 
                                                href={`/poker/admin/userintournaments/edit/${registration.id}`}
                                                className="btn btn-sm btn-outline-primary"
                                            >
                                                Edit
                                            </Link>
                                            {registration.isActive ? (
                                                <button 
                                                    className="btn btn-sm btn-outline-danger"
                                                    onClick={() => handleStatusChange(registration, false)}
                                                >
                                                    Eliminate
                                                </button>
                                            ) : (
                                                <button 
                                                    className="btn btn-sm btn-outline-success"
                                                    onClick={() => handleStatusChange(registration, true)}
                                                >
                                                    Reactivate
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filteredRegistrations.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="text-center">
                                        No registrations found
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