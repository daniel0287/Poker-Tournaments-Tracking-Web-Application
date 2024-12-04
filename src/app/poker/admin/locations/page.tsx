"use client";

import { ILocation } from "@/domain/ILocation";
import LocationService from "@/services/LocationService";
import { useEffect, useState } from "react";
import Link from 'next/link';

export default function AdminLocations() {
    const [locations, setLocations] = useState<ILocation[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadLocations = async () => {
            const jwt = localStorage.getItem('jwt');
            if (!jwt) return;

            try {
                const response = await LocationService.getAll(jwt);
                if (response.data) {
                    setLocations(response.data);
                }
            } catch (error) {
                console.error('Error:', error);
                setError('Failed to load locations');
            } finally {
                setLoading(false);
            }
        };

        loadLocations();
    }, []);

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this location?')) return;
        
        const jwt = localStorage.getItem('jwt');
        if (!jwt) return;

        try {
            await LocationService.delete(jwt, id);
            setLocations(prev => prev.filter(loc => loc.id !== id));
        } catch (error) {
            console.error('Error deleting location:', error);
            setError('Failed to delete location');
        }
    };

    if (loading) return <div className="d-flex justify-content-center p-5">
        <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
        </div>
    </div>;

    return (
        <div className="container">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h1>Locations</h1>
                <Link href="/poker/admin/locations/create" className="btn btn-primary">
                    Create New Location
                </Link>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            <div className="card">
                <div className="table-responsive">
                    <table className="table table-striped table-hover mb-0">
                        <thead>
                            <tr>
                                <th>Venue Name</th>
                                <th>Address</th>
                                <th>Phone Number</th>
                                <th>Max Tables</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {locations.map(location => (
                                <tr key={location.id}>
                                    <td>{location.venueName}</td>
                                    <td>{location.address}</td>
                                    <td>{location.phoneNumber}</td>
                                    <td>{location.maxTables}</td>
                                    <td>
                                        <div className="btn-group">
                                            <Link 
                                                href={`/poker/admin/locations/edit/${location.id}`}
                                                className="btn btn-sm btn-outline-primary"
                                            >
                                                Edit
                                            </Link>
                                            <button 
                                                onClick={() => handleDelete(location.id)}
                                                className="btn btn-sm btn-outline-danger"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {locations.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="text-center">
                                        No locations found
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