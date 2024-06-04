"use client";

import React, { useState, useContext, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';  // Ensure this import is correct
import { AppContext } from '@/state/AppContext';
import { IUserInTournament } from '@/domain/IUserInTournament';
import { ITournament } from '@/domain/ITournament';
import UserInTournamentService from '@/services/UserInTournamentService';
import TournamentService from '@/services/TournamentService';

const CreateUserInTournamentPage: React.FC = () => {
  const [tournamentId, setTournamentId] = useState('');
  const [tournaments, setTournaments] = useState<ITournament[]>([]);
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
        if (result.errors) {
          setError(result.errors.join(', '));
        } else {
          setTournaments(result.data || []);
        }
      }
    };

    fetchTournaments();
  }, []);

  const validateForm = () => {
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
      const userInTournamentData: IUserInTournament = {
        id: uuidv4(),
        tournamentId,
        appUserId: userInfo.id, // Use the authenticated user's ID
      };

      console.log('Submitting user in tournament data:', userInTournamentData);

      const storedJwt = localStorage.getItem('jwt');
      if (storedJwt) {
        const result = await UserInTournamentService.create(storedJwt, userInTournamentData);

        if (result.errors) {
          setError(result.errors.join(', '));
        } else {
          setSuccess('Registered for the tournament successfully. Redirecting...');
          setError('');
          setTimeout(() => {
            router.push('/poker/userintournaments');
          }, 2000);
        }
      } else {
        setError('User not authenticated.');
      }
    } catch (error: any) {
      console.error('Error registering for tournament:', error);
      setError(`Failed to register for tournament: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5">
      <h2>Register for Tournament</h2>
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
            <option value="">Select a tournament</option>
            {tournaments.map((tournament) => (
              <option key={tournament.id} value={tournament.id}>
                {tournament.title}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Registering...' : 'Register'}
        </button>
        {error && <p className="text-danger mt-3">{error}</p>}
        {success && <p className="text-success mt-3">{success}</p>}
      </form>
    </div>
  );
};

export default CreateUserInTournamentPage;
