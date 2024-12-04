// src/app/poker/admin/tournaments/edit/[id]/page.tsx
"use client";

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import TournamentService from '@/services/TournamentService';
import TournamentTypeService from '@/services/TournamentTypeService';
import LocationService from '@/services/LocationService';
import { ITournamentType } from '@/domain/ITournamentType';
import { ILocation } from '@/domain/ILocation';
import { ITournament, TournamentStatus } from '@/domain/ITournament';
import Link from 'next/link';

export default function EditTournament() {
   const router = useRouter();
   const params = useParams();
   const tournamentId = params.id as string;

   const [loading, setLoading] = useState(true);
   const [error, setError] = useState<string | null>(null);
   const [tournamentTypes, setTournamentTypes] = useState<ITournamentType[]>([]);
   const [locations, setLocations] = useState<ILocation[]>([]);

   const [formData, setFormData] = useState<ITournament>({
       id: '',
       title: '',
       description: '',
       tournamentTypeId: '',
       locationId: '',
       date: new Date().toISOString(),
       startTime: new Date().toISOString(),
       endTime: new Date().toISOString(),
       lateReg: new Date().toISOString(),
       buyIn: 0,
       maxPlayers: 0,
       registeredPlayers: 0,
       status: TournamentStatus.Draft,
       prizePool: 0,
       startingChips: 0,
       appUserId: ''
   });

   useEffect(() => {
       const loadData = async () => {
           const jwt = localStorage.getItem('jwt');
           if (!jwt) {
               router.push('/login');
               return;
           }

           try {
               const [tournamentResponse, typesResponse, locationsResponse] = await Promise.all([
                   TournamentService.getById(jwt, tournamentId),
                   TournamentTypeService.getAll(jwt),
                   LocationService.getAll(jwt)
               ]);

               if (tournamentResponse.data) {
                   setFormData(tournamentResponse.data);
               }
               if (typesResponse.data) setTournamentTypes(typesResponse.data);
               if (locationsResponse.data) setLocations(locationsResponse.data);
           } catch (error) {
               console.error('Error loading tournament:', error);
               setError('Failed to load tournament data');
           } finally {
               setLoading(false);
           }
       };

       loadData();
   }, [tournamentId, router]);

   const handleSubmit = async (e: React.FormEvent) => {
       e.preventDefault();
       const jwt = localStorage.getItem('jwt');
       if (!jwt) return;

       try {
           const response = await TournamentService.update(jwt, tournamentId, formData);
           if (response.data) {
               router.push('/poker/admin/tournaments');
           } else {
               setError('Failed to update tournament');
           }
       } catch (error) {
           console.error('Error updating tournament:', error);
           setError('An error occurred while updating the tournament');
       }
   };

   const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
       const { name, value } = e.target;
       setFormData(prev => ({
           ...prev,
           [name]: value
       }));
   };

   const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
       setFormData(prev => ({
           ...prev,
           status: e.target.value as TournamentStatus
       }));
   };

   const formatDateForInput = (dateString: string) => {
       return new Date(dateString).toISOString().split('T')[0];
   };

   const formatTimeForInput = (dateString: string) => {
       return new Date(dateString).toTimeString().slice(0, 5);
   };

   if (loading) return <div>Loading...</div>;
   if (error) return <div className="alert alert-danger">{error}</div>;

   return (
       <div className="container">
           <div className="d-flex justify-content-between align-items-center mb-4">
               <h1>Edit Tournament</h1>
               <Link href="/poker/admin/tournaments" className="btn btn-secondary">
                   Back to List
               </Link>
           </div>

           <form onSubmit={handleSubmit}>
               <div className="card">
                   <div className="card-body">
                       {/* Basic Information */}
                       <div className="mb-4">
                           <h3>Basic Information</h3>
                           <div className="row">
                               <div className="col-md-6 mb-3">
                                   <label className="form-label">Title</label>
                                   <input
                                       type="text"
                                       className="form-control"
                                       name="title"
                                       value={formData.title}
                                       onChange={handleChange}
                                       required
                                   />
                               </div>

                               <div className="col-12 mb-3">
                                   <label className="form-label">Description</label>
                                   <textarea
                                       className="form-control"
                                       name="description"
                                       value={formData.description || ''}
                                       onChange={handleChange}
                                       rows={3}
                                   />
                               </div>

                               <div className="col-md-6 mb-3">
                                   <label className="form-label">Status</label>
                                   <select
                                       className="form-select"
                                       name="status"
                                       value={formData.status}
                                       onChange={handleStatusChange}
                                       required
                                   >
                                       {Object.values(TournamentStatus).map(status => (
                                           <option key={status} value={status}>
                                               {status}
                                           </option>
                                       ))}
                                   </select>
                               </div>
                           </div>
                       </div>

                       {/* Tournament Settings */}
                       <div className="mb-4">
                           <h3>Tournament Settings</h3>
                           <div className="row">
                               <div className="col-md-6 mb-3">
                                   <label className="form-label">Tournament Type</label>
                                   <select
                                       className="form-select"
                                       name="tournamentTypeId"
                                       value={formData.tournamentTypeId || ''}
                                       onChange={handleChange}
                                       required
                                   >
                                       <option value="">Select type...</option>
                                       {tournamentTypes.map(type => (
                                           <option key={type.id} value={type.id}>
                                               {type.name}
                                           </option>
                                       ))}
                                   </select>
                               </div>

                               <div className="col-md-6 mb-3">
                                   <label className="form-label">Location</label>
                                   <select
                                       className="form-select"
                                       name="locationId"
                                       value={formData.locationId || ''}
                                       onChange={handleChange}
                                       required
                                   >
                                       <option value="">Select location...</option>
                                       {locations.map(location => (
                                           <option key={location.id} value={location.id}>
                                               {location.venueName}
                                           </option>
                                       ))}
                                   </select>
                               </div>
                           </div>
                       </div>

                       {/* Schedule */}
                       <div className="mb-4">
                           <h3>Schedule</h3>
                           <div className="row">
                               <div className="col-md-6 mb-3">
                                   <label className="form-label">Date</label>
                                   <input
                                       type="date"
                                       className="form-control"
                                       name="date"
                                       value={formatDateForInput(formData.date)}
                                       onChange={handleChange}
                                       required
                                   />
                               </div>

                               <div className="col-md-6 mb-3">
                                   <label className="form-label">Start Time</label>
                                   <input
                                       type="time"
                                       className="form-control"
                                       name="startTime"
                                       value={formatTimeForInput(formData.startTime)}
                                       onChange={handleChange}
                                       required
                                   />
                               </div>

                               <div className="col-md-6 mb-3">
                                   <label className="form-label">Late Registration Until</label>
                                   <input
                                       type="time"
                                       className="form-control"
                                       name="lateReg"
                                       value={formatTimeForInput(formData.lateReg)}
                                       onChange={handleChange}
                                       required
                                   />
                               </div>

                               <div className="col-md-6 mb-3">
                                   <label className="form-label">Expected End Time</label>
                                   <input
                                       type="time"
                                       className="form-control"
                                       name="endTime"
                                       value={formatTimeForInput(formData.endTime)}
                                       onChange={handleChange}
                                       required
                                   />
                               </div>
                           </div>
                       </div>

                       {/* Buy-in and Players */}
                       <div className="mb-4">
                           <h3>Buy-in and Players</h3>
                           <div className="row">
                               <div className="col-md-4 mb-3">
                                   <label className="form-label">Buy-in Amount ($)</label>
                                   <input
                                       type="number"
                                       className="form-control"
                                       name="buyIn"
                                       value={formData.buyIn}
                                       onChange={handleChange}
                                       min="0"
                                       required
                                   />
                               </div>

                               <div className="col-md-4 mb-3">
                                   <label className="form-label">Maximum Players</label>
                                   <input
                                       type="number"
                                       className="form-control"
                                       name="maxPlayers"
                                       value={formData.maxPlayers}
                                       onChange={handleChange}
                                       min="2"
                                       required
                                   />
                               </div>

                               <div className="col-md-4 mb-3">
                                   <label className="form-label">Starting Chips</label>
                                   <input
                                       type="number"
                                       className="form-control"
                                       name="startingChips"
                                       value={formData.startingChips}
                                       onChange={handleChange}
                                       min="1"
                                       required
                                   />
                               </div>
                           </div>
                       </div>
                   </div>

                   <div className="card-footer">
                       <div className="d-flex gap-2">
                           <button type="submit" className="btn btn-primary">
                               Save Changes
                           </button>
                           <Link href="/poker/admin/tournaments" className="btn btn-secondary">
                               Cancel
                           </Link>
                       </div>
                   </div>
               </div>
           </form>
       </div>
   );
}