"use client";

import React, { useState, useContext } from 'react';
import { useRouter } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid'; // Import the uuid library
import LocationService from '@/services/LocationService';
import { AppContext } from '@/state/AppContext';
import axios from 'axios'; // Import axios
import { ILocation } from '@/domain/ILocation'; // Import ILocation interface

const CreateLocationPage: React.FC = () => {
  const [address, setAddress] = useState('');
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');

  const context = useContext(AppContext);
  const router = useRouter();

  const validateForm = () => {
    if (!address) {
      setError('Address is required.');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    if (!context || !context.userInfo) {
      setError('User not authenticated.');
      return;
    }

    try {
      const locationData: ILocation = {
        id: uuidv4(), // Generate a valid GUID for the id
        address, // Ensure the address is included
        appUserId: context.userInfo.id // Ensure userInfo contains the user ID
      };

      console.log('Submitting location data:', locationData);

      const result = await LocationService.create(context.userInfo.jwt, locationData);

      if (result.errors) {
        setError(result.errors.join(', '));
        return;
      }

      setSuccess('Location created successfully. Redirecting to locations list...');
      setError('');
      setTimeout(() => {
        router.push('/poker/locations');
      }, 2000);
    } catch (error: any) {
      console.error('Error creating location:', error);
      if (axios.isAxiosError(error)) {
        setError(`Failed to create location: ${error.response?.data?.message || error.message}`);
      } else {
        setError(`Failed to create location: ${String(error)}`);
      }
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
          />
        </div>
        <button type="submit" className="btn btn-primary">Create</button>
        {error && <p className="text-danger mt-3">{error}</p>}
        {success && <p className="text-success mt-3">{success}</p>}
      </form>
    </div>
  );
};

export default CreateLocationPage;
