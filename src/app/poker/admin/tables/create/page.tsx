"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import TableService from '@/services/TableService';
import TournamentService from '@/services/TournamentService';
import { ITournament } from '@/domain/ITournament';
import Link from 'next/link';

interface ICreateTableDto {
   tournamentId: string;
   number: number;
   maxSeats: number;
   isActive: boolean;
   isBalancingTable: boolean;
}

export default function CreateTable() {
   const router = useRouter();
   const [error, setError] = useState<string | null>(null);
   const [tournaments, setTournaments] = useState<ITournament[]>([]);
   const [formData, setFormData] = useState<ICreateTableDto>({
       tournamentId: '',
       number: 1,
       maxSeats: 9,
       isActive: true,
       isBalancingTable: false
   });

   useEffect(() => {
       const loadTournaments = async () => {
           const jwt = localStorage.getItem('jwt');
           if (!jwt) return;

           try {
               const response = await TournamentService.getAll(jwt);
               if (response.data) {
                   setTournaments(response.data);
               }
           } catch (error) {
               console.error('Error loading tournaments:', error);
               setError('Failed to load tournaments');
           }
       };

       loadTournaments();
   }, []);

   const handleSubmit = async (e: React.FormEvent) => {
       e.preventDefault();
       const jwt = localStorage.getItem('jwt');
       if (!jwt) return;

       try {
           const response = await TableService.create(jwt, formData);

           if (response.data) {
               router.push('/poker/admin/tables');
           } else {
               setError('Failed to create table');
           }
       } catch (error) {
           console.error('Error creating table:', error);
           setError('An error occurred while creating the table');
       }
   };

   const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const target = e.target;
    const value = target instanceof HTMLInputElement && target.type === 'checkbox' 
        ? target.checked 
        : target.value;
    
    setFormData(prev => ({
        ...prev,
        [target.name]: value
    }));
};

   return (
       <div className="container">
           <div className="d-flex justify-content-between align-items-center mb-4">
               <h1>Create Table</h1>
               <Link href="/poker/admin/tables" className="btn btn-secondary">
                   Back to List
               </Link>
           </div>

           {error && <div className="alert alert-danger">{error}</div>}

           <div className="card">
               <div className="card-body">
                   <form onSubmit={handleSubmit}>
                       <div className="mb-3">
                           <label className="form-label">Tournament</label>
                           <select
                               className="form-select"
                               name="tournamentId"
                               value={formData.tournamentId}
                               onChange={handleChange}
                               required
                           >
                               <option value="">Select tournament...</option>
                               {tournaments.map(tournament => (
                                   <option key={tournament.id} value={tournament.id}>
                                       {tournament.title}
                                   </option>
                               ))}
                           </select>
                       </div>

                       <div className="mb-3">
                           <label className="form-label">Table Number</label>
                           <input
                               type="number"
                               className="form-control"
                               name="number"
                               value={formData.number}
                               onChange={handleChange}
                               required
                               min={1}
                           />
                       </div>

                       <div className="mb-3">
                           <label className="form-label">Maximum Seats</label>
                           <input
                               type="number"
                               className="form-control"
                               name="maxSeats"
                               value={formData.maxSeats}
                               onChange={handleChange}
                               required
                               min={2}
                               max={10}
                           />
                       </div>

                       <div className="mb-3 form-check">
                           <input
                               type="checkbox"
                               className="form-check-input"
                               id="isActive"
                               name="isActive"
                               checked={formData.isActive}
                               onChange={handleChange}
                           />
                           <label className="form-check-label" htmlFor="isActive">
                               Table is Active
                           </label>
                       </div>

                       <div className="mb-3 form-check">
                           <input
                               type="checkbox"
                               className="form-check-input"
                               id="isBalancingTable"
                               name="isBalancingTable"
                               checked={formData.isBalancingTable}
                               onChange={handleChange}
                           />
                           <label className="form-check-label" htmlFor="isBalancingTable">
                               Balancing Table
                           </label>
                       </div>

                       <div className="d-flex gap-2">
                           <button type="submit" className="btn btn-primary">
                               Create Table
                           </button>
                           <Link href="/poker/admin/tables" className="btn btn-secondary">
                               Cancel
                           </Link>
                       </div>
                   </form>
               </div>
           </div>
       </div>
   );
}