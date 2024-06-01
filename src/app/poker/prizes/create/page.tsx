"use client";

import React, { useState, useContext, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';
import { AppContext } from '@/state/AppContext';
import { IPrize } from '@/domain/IPrize';
import PrizeService from '@/services/PrizeService';
import PlacementService from '@/services/PlacementService';
import UnitService from '@/services/UnitService'; // Assuming this service exists
import { IUnit } from '@/domain/IUnit'; // Assuming this interface exists
import { IPlacement } from '@/domain/IPlacement';

const CreatePrizePage: React.FC = () => {
  const [placementId, setPlacementId] = useState('');
  const [unitId, setUnitId] = useState('');
  const [type, setType] = useState('');
  const [amount, setAmount] = useState<number | ''>('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [placements, setPlacements] = useState<IPlacement[]>([]);
  const [units, setUnits] = useState<IUnit[]>([]); // State for units
  const router = useRouter();
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('AppContext must be used within an AppState provider');
  }

  const { userInfo } = context;

  const validateForm = () => {
    if (placementId.trim() === '') {
      setError('Placement is required.');
      return false;
    }
    if (type.trim() === '') {
      setError('Type is required.');
      return false;
    }
    if (amount === '') {
      setError('Amount is required.');
      return false;
    }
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
      const prizeData: IPrize = {
        id: uuidv4(),
        placementId,
        unitId: unitId || undefined,
        type,
        amount: Number(amount),
        name,
        description: description || undefined,
      };

      console.log('Submitting prize data:', prizeData);

      const storedJwt = localStorage.getItem('jwt');
      if (storedJwt) {
        const result = await PrizeService.create(storedJwt, prizeData);

        if (result.errors) {
          setError(result.errors.join(', '));
        } else {
          setSuccess('Prize created successfully. Redirecting to prizes list...');
          setError('');
          setTimeout(() => {
            router.push('/poker/prizes');
          }, 2000);
        }
      } else {
        setError('User not authenticated.');
      }
    } catch (error: any) {
      console.error('Error creating prize:', error);
      setError(`Failed to create prize: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const loadPlacements = async () => {
    try {
      const storedJwt = localStorage.getItem('jwt');
      if (storedJwt) {
        const response = await PlacementService.getAll(storedJwt);
        if (response.data) {
          setPlacements(response.data);
          console.log('Fetched Placements:', response.data); // Debug line
        } else {
          console.error("Failed to load placements:", response.errors);
          setError("Failed to load placements.");
        }
      } else {
        setError("No JWT found. Please log in.");
      }
    } catch (error) {
      console.error("Failed to load placements:", error);
      setError("An unexpected error occurred while loading placements.");
    }
  };

  const loadUnits = async () => { // Function to load units
    try {
      const storedJwt = localStorage.getItem('jwt');
      if (storedJwt) {
        const response = await UnitService.getAll(storedJwt);
        if (response.data) {
          setUnits(response.data);
          console.log('Fetched Units:', response.data);
        } else {
          console.error("Failed to load units:", response.errors);
          setError("Failed to load units.");
        }
      } else {
        setError("No JWT found. Please log in.");
      }
    } catch (error) {
      console.error("Failed to load units:", error);
      setError("An unexpected error occurred while loading units.");
    }
  };

  useEffect(() => {
    if (userInfo) {
      loadPlacements();
      loadUnits(); // Load units when userInfo is available
    }
  }, [userInfo]);

  return (
    <div className="container mt-5">
      <h2>Create Prize</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group mb-3">
          <label htmlFor="placementId">Placement</label>
          <select
            id="placementId"
            className="form-control"
            value={placementId}
            onChange={(e) => setPlacementId(e.target.value)}
            disabled={loading}
          >
            <option value="">Select Placement</option>
            {placements.map((placement) => (
              <option key={placement.id} value={placement.id}>
                {placement.number} - {placement.tournament?.title}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group mb-3">
          <label htmlFor="unitId">Unit</label>
          <select
            id="unitId"
            className="form-control"
            value={unitId}
            onChange={(e) => setUnitId(e.target.value)}
            disabled={loading}
          >
            <option value="">Select Unit</option>
            {units.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unit.name}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group mb-3">
          <label htmlFor="type">Type</label>
          <input
            type="text"
            id="type"
            className="form-control"
            value={type}
            onChange={(e) => setType(e.target.value)}
            placeholder="Enter prize type"
            disabled={loading}
          />
        </div>
        <div className="form-group mb-3">
          <label htmlFor="amount">Amount</label>
          <input
            type="number"
            id="amount"
            className="form-control"
            value={amount}
            onChange={(e) => setAmount(e.target.value ? Number(e.target.value) : '')}
            placeholder="Enter prize amount"
            disabled={loading}
          />
        </div>
        <div className="form-group mb-3">
          <label htmlFor="name">Name</label>
          <input
            type="text"
            id="name"
            className="form-control"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter prize name"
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
            placeholder="Enter prize description"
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

export default CreatePrizePage;
