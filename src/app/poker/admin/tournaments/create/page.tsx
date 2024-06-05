"use client"

import React, { useState, useEffect, useContext } from 'react';
import { useRouter } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';
import { AppContext } from '@/state/AppContext';
import { ITournament } from '@/domain/ITournament';
import TournamentService from '@/services/TournamentService';
import TournamentTypeService from '@/services/TournamentTypeService';
import LocationService from '@/services/LocationService'; // Import the location service
import { ITournamentType } from '@/domain/ITournamentType';
import { ILocation } from '@/domain/ILocation'; // Import the location interface

const CreateTournamentPage: React.FC = () => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [date, setDate] = useState('');
    const [lateReg, setLateReg] = useState('');
    const [startTime, setStartTime] = useState('');
    const [endTime, setEndTime] = useState('');
    const [buyIn, setBuyIn] = useState<number | ''>('');
    const [maxPlayers, setMaxPlayers] = useState<number | ''>('');
    const [tournamentTypeId, setTournamentTypeId] = useState('');
    const [locationId, setLocationId] = useState('');
    const [tournamentTypes, setTournamentTypes] = useState<ITournamentType[]>([]);
    const [locations, setLocations] = useState<ILocation[]>([]); // Add state for locations
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const context = useContext(AppContext);

    if (!context) {
        throw new Error('AppContext must be used within an AppState provider');
    }

    const { userInfo } = context;

    useEffect(() => {
        const fetchTournamentTypes = async () => {
            const storedJwt = localStorage.getItem('jwt');
            if (storedJwt) {
                const result = await TournamentTypeService.getAll(storedJwt);
                if (result.data) {
                    setTournamentTypes(result.data);
                } else {
                    console.error("Failed to load tournament types:", result.errors);
                }
            }
        };

        const fetchLocations = async () => { // Fetch locations from the server
            const storedJwt = localStorage.getItem('jwt');
            if (storedJwt) {
                const result = await LocationService.getAll(storedJwt);
                if (result.data) {
                    setLocations(result.data);
                } else {
                    console.error("Failed to load locations:", result.errors);
                }
            }
        };

        fetchTournamentTypes();
        fetchLocations(); // Call fetch locations
    }, []);

    const validateForm = () => {
        if (title.trim() === '') {
            setError('Title is required.');
            return false;
        }
        if (date.trim() === '') {
            setError('Date is required.');
            return false;
        }
        if (lateReg.trim() === '') {
            setError('Late registration time is required.');
            return false;
        }
        if (startTime.trim() === '') {
            setError('Start time is required.');
            return false;
        }
        if (endTime.trim() === '') {
            setError('End time is required.');
            return false;
        }
        if (buyIn === '') {
            setError('Buy-in amount is required.');
            return false;
        }
        if (maxPlayers === '') {
            setError('Maximum players are required.');
            return false;
        }
        setError('');
        return true;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateForm()) return;

        if (!userInfo) {
            setError('User not authenticated.');
            return;
        }

        setLoading(true);

        try {
            // Combine date and time to form valid DateTime strings
            const combinedLateReg = `${date}T${lateReg}:00`;
            const combinedStartTime = `${date}T${startTime}:00`;
            const combinedEndTime = `${date}T${endTime}:00`;

            const tournamentData: ITournament = {
                id: uuidv4(),
                appUserId: userInfo.id,
                title,
                description,
                date: `${date}T00:00:00`,
                lateReg: combinedLateReg,
                startTime: combinedStartTime,
                endTime: combinedEndTime,
                buyIn: Number(buyIn),
                maxPlayers: Number(maxPlayers),
                tournamentTypeId: tournamentTypeId || undefined,
                locationId: locationId || undefined,
                registeredPlayers: 0,
            };

            console.log('Submitting tournament data:', tournamentData);

            const storedJwt = localStorage.getItem('jwt');
            if (storedJwt) {
                const result = await TournamentService.create(storedJwt, tournamentData);

                if (result.errors) {
                    setError(result.errors.join(', '));
                } else {
                    setSuccess('Tournament created successfully. Redirecting to tournaments list...');
                    setError('');
                    setTimeout(() => {
                        router.push('/poker/tournaments');
                    }, 2000);
                }
            } else {
                setError('User not authenticated.');
            }
        } catch (error: any) {
            console.error('Error creating tournament:', error);
            setError(`Failed to create tournament: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mt-5">
            <h2>Create Tournament</h2>
            <form onSubmit={handleSubmit}>
                <div className="form-group mb-3">
                    <label htmlFor="title">Title</label>
                    <input
                        type="text"
                        id="title"
                        className="form-control"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Enter tournament title"
                        disabled={loading}
                    />
                </div>
                <div className="form-group mb-3">
                    <label htmlFor="description">Description</label>
                    <textarea
                        id="description"
                        className="form-control"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Enter tournament description"
                        disabled={loading}
                    />
                </div>
                <div className="form-group mb-3">
                    <label htmlFor="date">Date</label>
                    <input
                        type="date"
                        id="date"
                        className="form-control"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        placeholder="Enter tournament date"
                        disabled={loading}
                    />
                </div>
                <div className="form-group mb-3">
                    <label htmlFor="lateReg">Late Registration Time</label>
                    <input
                        type="time"
                        id="lateReg"
                        className="form-control"
                        value={lateReg}
                        onChange={(e) => setLateReg(e.target.value)}
                        placeholder="Enter late registration time"
                        disabled={loading}
                    />
                </div>
                <div className="form-group mb-3">
                    <label htmlFor="startTime">Start Time</label>
                    <input
                        type="time"
                        id="startTime"
                        className="form-control"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        placeholder="Enter start time"
                        disabled={loading}
                    />
                </div>
                <div className="form-group mb-3">
                    <label htmlFor="endTime">End Time</label>
                    <input
                        type="time"
                        id="endTime"
                        className="form-control"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        placeholder="Enter end time"
                        disabled={loading}
                    />
                </div>
                <div className="form-group mb-3">
                    <label htmlFor="buyIn">Buy-In Amount</label>
                    <input
                        type="number"
                        id="buyIn"
                        className="form-control"
                        value={buyIn}
                        onChange={(e) => setBuyIn(e.target.value ? Number(e.target.value) : '')}
                        placeholder="Enter buy-in amount"
                        disabled={loading}
                    />
                </div>
                <div className="form-group mb-3">
                    <label htmlFor="maxPlayers">Maximum Players</label>
                    <input
                        type="number"
                        id="maxPlayers"
                        className="form-control"
                        value={maxPlayers}
                        onChange={(e) => setMaxPlayers(e.target.value ? Number(e.target.value) : '')}
                        placeholder="Enter maximum players"
                        disabled={loading}
                    />
                </div>
                <div className="form-group mb-3">
                    <label htmlFor="tournamentTypeId">Tournament Type</label>
                    <select
                        id="tournamentTypeId"
                        className="form-control"
                        value={tournamentTypeId}
                        onChange={(e) => setTournamentTypeId(e.target.value)}
                        disabled={loading}
                    >
                        <option value="">Select tournament type</option>
                        {tournamentTypes.map((type) => (
                            <option key={type.id} value={type.id}>
                                {type.name}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="form-group mb-3">
                    <label htmlFor="locationId">Location</label>
                    <select
                        id="locationId"
                        className="form-control"
                        value={locationId}
                        onChange={(e) => setLocationId(e.target.value)}
                        disabled={loading}
                    >
                        <option value="">Select location</option>
                        {locations.map((location) => (
                            <option key={location.id} value={location.id}>
                                {location.address}
                            </option>
                        ))}
                    </select>
                </div>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? 'Creating...' : 'Create'}
                </button>
                {error && <p className="text-danger mt-3">{error}</p>}
                {success && <p className="text-success mt-3">{success}</p>}
            </form>
        </div>
    );
};

export default CreateTournamentPage;
