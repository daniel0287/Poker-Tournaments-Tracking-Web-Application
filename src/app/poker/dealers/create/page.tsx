"use client"

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import 'bootstrap/dist/css/bootstrap.min.css';

const CreateDealer = () => {
    const [formData, setFormData] = useState({
        TournamentId: '',
        Username: '',
        CreatedBy: '',
        CreatedAt: '',
        UpdatedBy: '',
        UpdatedAt: ''
    });

    const router = useRouter();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        // Add your form submission logic here
        console.log(formData);
        router.push('/admin/Dealer'); // Redirect to the dealer list after submission
    };

    return (
        
                            
            
            <main>
                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <label htmlFor="TournamentId" className="form-label">TournamentId</label>
                        <input type="text" className="form-control" id="TournamentId" name="TournamentId" value={formData.TournamentId} onChange={handleChange} required />
                    </div>
                    <div className="mb-3">
                        <label htmlFor="Username" className="form-label">Username</label>
                        <input type="text" className="form-control" id="Username" name="Username" value={formData.Username} onChange={handleChange} required />
                    </div>
                    <div className="mb-3">
                        <label htmlFor="CreatedBy" className="form-label">CreatedBy</label>
                        <input type="text" className="form-control" id="CreatedBy" name="CreatedBy" value={formData.CreatedBy} onChange={handleChange} />
                    </div>
                    <div className="mb-3">
                        <label htmlFor="CreatedAt" className="form-label">CreatedAt</label>
                        <input type="datetime-local" className="form-control" id="CreatedAt" name="CreatedAt" value={formData.CreatedAt} onChange={handleChange} />
                    </div>
                    <div className="mb-3">
                        <label htmlFor="UpdatedBy" className="form-label">UpdatedBy</label>
                        <input type="text" className="form-control" id="UpdatedBy" name="UpdatedBy" value={formData.UpdatedBy} onChange={handleChange} />
                    </div>
                    <div className="mb-3">
                        <label htmlFor="UpdatedAt" className="form-label">UpdatedAt</label>
                        <input type="datetime-local" className="form-control" id="UpdatedAt" name="UpdatedAt" value={formData.UpdatedAt} onChange={handleChange} />
                    </div>
                    <button type="submit" className="btn btn-primary">Create</button>
                </form>
                <div className="mt-3">
                    <a href="/admin/Dealer">Back to List</a>
                </div>
            </main>
    );
};

export default CreateDealer;
