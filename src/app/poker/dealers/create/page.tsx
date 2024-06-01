"use client";

import React, { useState, useContext, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';
import { AppContext } from '@/state/AppContext';
import { IDealer } from '@/domain/IDealer';
import DealerService from '@/services/DealerService';
import TournamentService from '@/services/TournamentService'; // Assuming this service exists
import { ITournament } from '@/domain/ITournament'; // Assuming this interface exists

const CreateDealerPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [tournamentId, setTournamentId] = useState('');
  const [tournaments, setTournaments] = useState<ITournament[]>([]); // State for tournaments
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
    if (username.trim() === '') {
      setError('Username is required.');
      return false;
    }
    if (tournamentId.trim() === '') {
      setError('Tournament is required.');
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
      const dealerData: IDealer = {
        id: uuidv4(),
        username,
        tournamentId
      };

      console.log('Submitting dealer data:', dealerData);

      const storedJwt = localStorage.getItem('jwt');
      if (storedJwt) {
        const result = await DealerService.create(storedJwt, dealerData);

        if (result.errors) {
          setError(result.errors.join(', '));
        } else {
          setSuccess('Dealer created successfully. Redirecting to dealers list...');
          setError('');
          setTimeout(() => {
            router.push('/poker/dealers');
          }, 2000);
        }
      } else {
        setError('User not authenticated.');
      }
    } catch (error: any) {
      console.error('Error creating dealer:', error);
      setError(`Failed to create dealer: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const loadTournaments = async () => {
    try {
      const storedJwt = localStorage.getItem('jwt');
      if (storedJwt) {
        const response = await TournamentService.getAll(storedJwt);
        if (response.data) {
          setTournaments(response.data);
          console.log('Fetched Tournaments:', response.data);
        } else {
          console.error("Failed to load tournaments:", response.errors);
          setError("Failed to load tournaments.");
        }
      } else {
        setError("No JWT found. Please log in.");
      }
    } catch (error) {
      console.error("Failed to load tournaments:", error);
      setError("An unexpected error occurred while loading tournaments.");
    }
  };

  useEffect(() => {
    if (userInfo) {
      loadTournaments();
    }
  }, [userInfo]);

  return (
    <div className="container mt-5">
      <h2>Create Dealer</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group mb-3">
          <label htmlFor="username">Username</label>
          <input
            type="text"
            id="username"
            className="form-control"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter dealer username"
            disabled={loading}
          />
        </div>
        <div className="form-group mb-3">
          <label htmlFor="tournamentId">Tournament</label>
          <select
            id="tournamentId"
            className="form-control"
            value={tournamentId}
            onChange={(e) => setTournamentId(e.target.value)}
            disabled={loading}
          >
            <option value="">Select Tournament</option>
            {tournaments.map((tournament) => (
              <option key={tournament.id} value={tournament.id}>
                {tournament.title}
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

export default CreateDealerPage;
