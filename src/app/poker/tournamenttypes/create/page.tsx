"use client";

import React, { useState, useContext } from 'react';
import { useRouter } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';
import { AppContext } from '@/state/AppContext';
import { ITournamentType } from '@/domain/ITournamentType';
import TournamentTypeService from '@/services/TournamentTypeService';

const CreateTournamentTypePage: React.FC = () => {
  const [name, setName] = useState('');
  const [playersPerTable, setPlayersPerTable] = useState<number | ''>('');
  const [levelLength, setLevelLength] = useState<number | ''>('');
  const [bbAnte, setBbAnte] = useState(false);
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
    if (playersPerTable === '') {
      setError('Players per table is required.');
      return false;
    }
    if (levelLength === '') {
      setError('Level length is required.');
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
      const tournamentTypeData: ITournamentType = {
        id: uuidv4(),
        name,
        playersPerTable: Number(playersPerTable),
        levelLength: Number(levelLength),
        bbAnte,
      };

      console.log('Submitting tournament type data:', tournamentTypeData);

      const storedJwt = localStorage.getItem('jwt');
      if (storedJwt) {
        const result = await TournamentTypeService.create(storedJwt, tournamentTypeData);

        if (result.errors) {
          setError(result.errors.join(', '));
        } else {
          setSuccess('Tournament type created successfully. Redirecting to tournament types list...');
          setError('');
          setTimeout(() => {
            router.push('/poker/tournamenttypes');
          }, 2000);
        }
      } else {
        setError('User not authenticated.');
      }
    } catch (error: any) {
      console.error('Error creating tournament type:', error);
      setError(`Failed to create tournament type: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5">
      <h2>Create Tournament Type</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group mb-3">
          <label htmlFor="name">Name</label>
          <input
            type="text"
            id="name"
            className="form-control"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter tournament type name"
            disabled={loading}
          />
        </div>
        <div className="form-group mb-3">
          <label htmlFor="playersPerTable">Players Per Table</label>
          <input
            type="number"
            id="playersPerTable"
            className="form-control"
            value={playersPerTable}
            onChange={(e) => setPlayersPerTable(e.target.value ? Number(e.target.value) : '')}
            placeholder="Enter players per table"
            disabled={loading}
          />
        </div>
        <div className="form-group mb-3">
          <label htmlFor="levelLength">Level Length (minutes)</label>
          <input
            type="number"
            id="levelLength"
            className="form-control"
            value={levelLength}
            onChange={(e) => setLevelLength(e.target.value ? Number(e.target.value) : '')}
            placeholder="Enter level length"
            disabled={loading}
          />
        </div>
        <div className="form-group mb-3 form-check">
          <input
            type="checkbox"
            id="bbAnte"
            className="form-check-input"
            checked={bbAnte}
            onChange={(e) => setBbAnte(e.target.checked)}
            disabled={loading}
          />
          <label htmlFor="bbAnte" className="form-check-label">Big Blind Ante</label>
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

export default CreateTournamentTypePage;
