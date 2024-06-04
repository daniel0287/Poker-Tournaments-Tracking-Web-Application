"use client";

import React, { useState, useContext } from 'react';
import { useRouter } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';
import { AppContext } from '@/state/AppContext';
import { IUnit } from '@/domain/IUnit';
import UnitService from '@/services/UnitService';

const CreateUnitPage: React.FC = () => {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('AppContext must be used within an AppState provider');
  }

  const { userInfo } = context;

  const validateForm = () => {
    if (name.trim() === '') {
      setError('Name is required.');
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
      const unitData: IUnit = {
        id: uuidv4(),
        name,
      };

      console.log('Submitting unit data:', unitData);

      const storedJwt = localStorage.getItem('jwt');
      if (storedJwt) {
        const result = await UnitService.create(storedJwt, unitData);

        if (result.errors) {
          setError(result.errors.join(', '));
        } else {
          setSuccess('Unit created successfully. Redirecting to units list...');
          setError('');
          setTimeout(() => {
            router.push('/poker/units');
          }, 2000);
        }
      } else {
        setError('User not authenticated.');
      }
    } catch (error: any) {
      console.error('Error creating unit:', error);
      setError(`Failed to create unit: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5">
      <h2>Create Unit</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group mb-3">
          <label htmlFor="name">Name</label>
          <input
            type="text"
            id="name"
            className="form-control"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter unit name"
            disabled={loading}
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

export default CreateUnitPage;
