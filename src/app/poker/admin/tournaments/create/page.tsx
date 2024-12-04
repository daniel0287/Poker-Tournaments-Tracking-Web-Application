// src/app/poker/admin/tournaments/create/page.tsx
"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import TournamentService from '@/services/TournamentService';
import TournamentTypeService from '@/services/TournamentTypeService';
import LocationService from '@/services/LocationService';
import { ITournamentType } from '@/domain/ITournamentType';
import { ILocation } from '@/domain/ILocation';
import { TournamentStatus } from '@/domain/ITournament';

const getUserIdFromToken = (token: string): string | null => {
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];
    } catch (error) {
        console.error('Error parsing token:', error);
        return null;
    }
  };

export default function CreateTournament() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [tournamentTypes, setTournamentTypes] = useState<ITournamentType[]>([]);
    const [locations, setLocations] = useState<ILocation[]>([]);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        tournamentTypeId: '',
        locationId: '',
        date: '',
        startTime: '',
        endTime: '',
        lateReg: '',
        buyIn: 0,
        maxPlayers: 0,
        startingChips: 0
    });

    useEffect(() => {
        const loadFormData = async () => {
            const jwt = localStorage.getItem('jwt');
            if (!jwt) {
                router.push('/login');
                return;
            }

            try {
                const [typesResponse, locationsResponse] = await Promise.all([
                    TournamentTypeService.getAll(jwt),
                    LocationService.getAll(jwt)
                ]);

                if (typesResponse.data) setTournamentTypes(typesResponse.data);
                if (locationsResponse.data) setLocations(locationsResponse.data);
            } catch (error) {
                console.error('Error loading form data:', error);
                setError('Failed to load form data');
            } finally {
                setLoading(false);
            }
        };

        loadFormData();
    }, [router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const jwt = localStorage.getItem('jwt');
        if (!jwt) {
            setError('No authentication token found. Please log in again.');
            return;
        }
    
        const userId = getUserIdFromToken(jwt);
        if (!userId) {
            setError('Unable to get user information from token. Please log in again.');
            return;
        }
    
        try {
            const tournamentData = {
                id: crypto.randomUUID(),
                appUserId: userId, // This should now be a valid GUID
                registeredPlayers: 0,
                prizePool: 0,
                ...formData,
                buyIn: Number(formData.buyIn),
                maxPlayers: Number(formData.maxPlayers),
                startingChips: Number(formData.startingChips),
                status: TournamentStatus.Draft,
            };
    
            console.log('Tournament data being sent:', JSON.stringify(tournamentData, null, 2));
    
            const response = await TournamentService.create(jwt, tournamentData);
    
            if (response.data) {
                router.push('/poker/admin/tournaments');
            } else if (response.errors) {
                setError(response.errors.join(', '));
            } else {
                setError('Failed to create tournament');
            }
        } catch (error) {
            console.error('Error creating tournament:', error);
            setError('An error occurred while creating the tournament');
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    if (loading) return <div>Loading...</div>;
    if (error) return <div className="alert alert-danger">{error}</div>;

    return (
        <div className="container">
            <h1 className="mb-4">Create Tournament</h1>

            <form onSubmit={handleSubmit}>
                <div className="card">
                    <div className="card-body">
                        {/* Basic Information */}
                        <div className="mb-4">
                            <h3>Basic Information</h3>
                            <div className="row">
                                <div className="col-md-6 mb-3">
                                    <label className="form-label">Title</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        name="title"
                                        value={formData.title}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="col-12 mb-3">
                                    <label className="form-label">Description</label>
                                    <textarea
                                        className="form-control"
                                        name="description"
                                        value={formData.description}
                                        onChange={handleChange}
                                        rows={3}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Tournament Settings */}
                        <div className="mb-4">
                            <h3>Tournament Settings</h3>
                            <div className="row">
                                <div className="col-md-6 mb-3">
                                    <label className="form-label">Tournament Type</label>
                                    <select
                                        className="form-select"
                                        name="tournamentTypeId"
                                        value={formData.tournamentTypeId}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">Select type...</option>
                                        {tournamentTypes.map(type => (
                                            <option key={type.id} value={type.id}>
                                                {type.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="col-md-6 mb-3">
                                    <label className="form-label">Location</label>
                                    <select
                                        className="form-select"
                                        name="locationId"
                                        value={formData.locationId}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">Select location...</option>
                                        {locations.map(location => (
                                            <option key={location.id} value={location.id}>
                                                {location.venueName}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Schedule */}
                        <div className="mb-4">
                            <h3>Schedule</h3>
                            <div className="row">
                                <div className="col-md-6 mb-3">
                                    <label className="form-label">Date</label>
                                    <input
                                        type="date"
                                        className="form-control"
                                        name="date"
                                        value={formData.date}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="col-md-6 mb-3">
                                    <label className="form-label">Start Time</label>
                                    <input
                                        type="time"
                                        className="form-control"
                                        name="startTime"
                                        value={formData.startTime}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="col-md-6 mb-3">
                                    <label className="form-label">Late Registration Until</label>
                                    <input
                                        type="time"
                                        className="form-control"
                                        name="lateReg"
                                        value={formData.lateReg}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="col-md-6 mb-3">
                                    <label className="form-label">Expected End Time</label>
                                    <input
                                        type="time"
                                        className="form-control"
                                        name="endTime"
                                        value={formData.endTime}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Buy-in and Players */}
                        <div className="mb-4">
                            <h3>Buy-in and Players</h3>
                            <div className="row">
                                <div className="col-md-4 mb-3">
                                    <label className="form-label">Buy-in Amount ($)</label>
                                    <input
                                        type="number"
                                        className="form-control"
                                        name="buyIn"
                                        value={formData.buyIn}
                                        onChange={handleChange}
                                        min="0"
                                        required
                                    />
                                </div>

                                <div className="col-md-4 mb-3">
                                    <label className="form-label">Maximum Players</label>
                                    <input
                                        type="number"
                                        className="form-control"
                                        name="maxPlayers"
                                        value={formData.maxPlayers}
                                        onChange={handleChange}
                                        min="2"
                                        required
                                    />
                                </div>

                                <div className="col-md-4 mb-3">
                                    <label className="form-label">Starting Chips</label>
                                    <input
                                        type="number"
                                        className="form-control"
                                        name="startingChips"
                                        value={formData.startingChips}
                                        onChange={handleChange}
                                        min="1"
                                        required
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="card-footer">
                        <button type="submit" className="btn btn-primary">
                            Create Tournament
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
}