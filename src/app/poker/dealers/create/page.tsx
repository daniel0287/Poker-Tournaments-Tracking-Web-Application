"use client";

import React, { useState, useContext } from 'react';
import { useRouter } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';
import { AppContext } from '@/state/AppContext';
import { IDealer } from '@/domain/IDealer';
import DealerService from '@/services/DealerService';

const CreateDealerPage: React.FC = () => {
  const [dealer, setDealers] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false); // Add loading state
  const router = useRouter();
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('AppContext must be used within an AppState provider');
  }

  const { userInfo } = context;

  const validateForm = () => {
    if (dealer.trim() === '') {
      setError('Dealer is required.');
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

    setLoading(true); // Set loading state to true

    try {
      const dealerData: IDealer = {
        id: uuidv4(), // Generate a valid GUID for the id
        tournamentId, // Ensure the address is included
        username: userInfo.id // Ensure userInfo contains the user ID
      };

      console.log('Submitting dealer data:', dealerData);

      const storedJwt = localStorage.getItem('jwt');
      if (storedJwt) {
        const result = await DealerService.create(storedJwt, dealerData);

        setSuccess('Dealer created successfully. Redirecting to dealers list...');
        setError('');
        setTimeout(() => {
          router.push('/poker/dealers');
        }, 2000);
      } else {
        setError('User not authenticated.');
      }
    } catch (error: any) {
      console.error('Error creating dealer:', error);
      setError(`Failed to create dealer: ${error.message}`);
    } finally {
      setLoading(false); // Set loading state to false
    }
  };

  return (
    <div className="container mt-5">
      <h2>Create Location</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group mb-3">
          <label htmlFor="address">Address</label>
          <input
            type="text"
            id="address"
            className="form-control"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Enter location address"
            disabled={loading} // Disable input while loading
          />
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

export default CreateLocationPage;
