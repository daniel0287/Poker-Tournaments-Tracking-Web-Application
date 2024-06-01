"use client";

import React, { useState, useEffect, useContext } from 'react';
import { useRouter } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';
import { AppContext } from '@/state/AppContext';
import { ITable } from '@/domain/ITable';
import TableService from '@/services/TableService';
import TournamentService from '@/services/TournamentService'; // Import the TournamentService
import { ITournament } from '@/domain/ITournament';

const CreateTablePage: React.FC = () => {
  const [tournamentId, setTournamentId] = useState('');
  const [number, setNumber] = useState<number | ''>('');
  const [tournaments, setTournaments] = useState<ITournament[]>([]); // State for storing tournaments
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
    const fetchTournaments = async () => {
      const storedJwt = localStorage.getItem('jwt');
      if (storedJwt) {
        const result = await TournamentService.getAll(storedJwt);
        if (result.data) {
          setTournaments(result.data);
        } else {
          console.error("Failed to load tournaments:", result.errors);
        }
      }
    };

    fetchTournaments();
  }, []);

  const validateForm = () => {
    if (tournamentId.trim() === '') {
      setError('Tournament ID is required.');
      return false;
    }
    if (number === '') {
      setError('Number is required.');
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
      const tableData: ITable = {
        id: uuidv4(),
        tournamentId,
        number: Number(number)
      };

      console.log('Submitting table data:', tableData);

      const storedJwt = localStorage.getItem('jwt');
      if (storedJwt) {
        const result = await TableService.create(storedJwt, tableData);

        if (result.errors) {
          setError(result.errors.join(', '));
        } else {
          setSuccess('Table created successfully. Redirecting to tables list...');
          setError('');
          setTimeout(() => {
            router.push('/poker/tables');
          }, 2000);
        }
      } else {
        setError('User not authenticated.');
      }
    } catch (error: any) {
      console.error('Error creating table:', error);
      setError(`Failed to create table: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5">
      <h2>Create Table</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group mb-3">
          <label htmlFor="tournamentId">Tournament</label>
          <select
            id="tournamentId"
            className="form-control"
            value={tournamentId}
            onChange={(e) => setTournamentId(e.target.value)}
            disabled={loading}
          >
            <option value="">Select tournament</option>
            {tournaments.map((tournament) => (
              <option key={tournament.id} value={tournament.id}>
                {tournament.title}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group mb-3">
          <label htmlFor="number">Number</label>
          <input
            type="number"
            id="number"
            className="form-control"
            value={number}
            onChange={(e) => setNumber(e.target.value ? Number(e.target.value) : '')}
            placeholder="Enter table number"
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

export default CreateTablePage;