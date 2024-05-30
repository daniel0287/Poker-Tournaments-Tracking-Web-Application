import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import LocationService from '@/services/LocationService';
import { ILocation } from '@/domain/ILocation';

const LocationDetailsPage: React.FC = () => {
  const [location, setLocation] = useState<ILocation | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { id } = router.query;

  useEffect(() => {
    if (id) {
      fetchLocationDetails(id as string);
    }
  }, [id]);

  const fetchLocationDetails = async (locationId: string) => {
    setLoading(true);
    setError('');

    try {
      const storedJwt = localStorage.getItem('jwt');
      if (storedJwt) {
        const result = await LocationService.getById(storedJwt, locationId);

        if (result.errors && result.errors.length > 0) {
          setError(result.errors.join(', '));
        } else if (result.data) {
          setLocation(result.data);
        } else {
          setError('Location not found.');
        }
      } else {
        setError('User not authenticated.');
      }
    } catch (error: any) {
      console.error('Error fetching location details:', error);
      setError(`Failed to fetch location details: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div className="text-danger mt-3">{error}</div>;
  }

  if (!location) {
    return <div>Location not found.</div>;
  }

  return (
    <div className="container mt-5">
      <h1>Details</h1>
      <div>
        <h4>Location</h4>
        <hr />
        <dl className="row">
          <dt className="col-sm-2">Address</dt>
          <dd className="col-sm-10">{location.address}</dd>
          {/* Add more fields as necessary */}
        </dl>
      </div>
      <div>
        <a href={`/poker/locations/edit/${location.id}`}>Edit</a> |
        <a href="/poker/locations">Back to List</a>
      </div>
    </div>
  );
};

export default LocationDetailsPage;
