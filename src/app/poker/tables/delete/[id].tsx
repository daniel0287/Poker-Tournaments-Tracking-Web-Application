"use client";

import React, { useState, useContext, useEffect } from 'react';
import { useRouter } from 'next/router';
import { AppContext } from '@/state/AppContext';
import LocationService from '@/services/LocationService';

const DeleteLocationPage: React.FC = () => {
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { id } = router.query; // Get the id from the URL
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('AppContext must be used within an AppState provider');
  }

  const { userInfo } = context;

  const handleDelete = async () => {
    if (!userInfo) {
      setError('User not authenticated.');
      return;
    }

    setLoading(true); // Set loading state to true

    try {
      const storedJwt = localStorage.getItem('jwt');
      if (storedJwt && typeof id === 'string') {
        const result = await LocationService.delete(storedJwt, id);

        if (result.errors && result.errors.length > 0) {
          setError(result.errors.join(', '));
          setSuccess('');
        } else {
          setSuccess('Location deleted successfully. Redirecting to locations list...');
          setError('');
          setTimeout(() => {
            router.push('/poker/locations');
          }, 2000);
        }
      } else {
        setError('User not authenticated or invalid ID.');
      }
    } catch (error: any) {
      console.error('Error deleting location:', error);
      setError(`Failed to delete location: ${error.message}`);
    } finally {
      setLoading(false); // Set loading state to false
    }
  };

  useEffect(() => {
    if (id) {
      handleDelete();
    }
  }, [id]);

  return (
    <div className="container mt-5">
      <h2>Delete Location</h2>
      {loading && <p>Deleting...</p>}
      {error && <p className="text-danger mt-3">{error}</p>}
      {success && <p className="text-success mt-3">{success}</p>}
    </div>
  );
};

export default DeleteLocationPage;
