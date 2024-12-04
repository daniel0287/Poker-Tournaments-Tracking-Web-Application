"use client";

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import TableService from '@/services/TableService';
import TournamentService from '@/services/TournamentService';
import { ITable } from '@/domain/ITable';
import { ITournament } from '@/domain/ITournament';
import Link from 'next/link';

export default function EditTable() {
   const router = useRouter();
   const params = useParams();
   const tableId = params.id as string;

   const [loading, setLoading] = useState(true);
   const [error, setError] = useState<string | null>(null);
   const [tournaments, setTournaments] = useState<ITournament[]>([]);
   const [formData, setFormData] = useState<ITable>({
       id: '',
       tournamentId: '',
       number: 1,
       maxSeats: 9,
       isActive: true,
       isBalancingTable: false
   });

   useEffect(() => {
       const loadData = async () => {
           const jwt = localStorage.getItem('jwt');
           if (!jwt) return;

           try {
               const [tableResponse, tournamentsResponse] = await Promise.all([
                   TableService.getById(jwt, tableId),
                   TournamentService.getAll(jwt)
               ]);

               if (tableResponse.data) {
                   setFormData(tableResponse.data);
               }
               if (tournamentsResponse.data) {
                   setTournaments(tournamentsResponse.data);
               }
           } catch (error) {
               console.error('Error loading data:', error);
               setError('Failed to load table data');
           } finally {
               setLoading(false);
           }
       };

       loadData();
   }, [tableId]);

   const handleSubmit = async (e: React.FormEvent) => {
       e.preventDefault();
       const jwt = localStorage.getItem('jwt');
       if (!jwt) return;

       try {
           const response = await TableService.update(jwt, tableId, formData);

           if (response.data) {
               router.push('/poker/admin/tables');
           } else {
               setError('Failed to update table');
           }
       } catch (error) {
           console.error('Error updating table:', error);
           setError('An error occurred while updating the table');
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

   if (loading) return <div>Loading...</div>;

   return (
       <div className="container">
           <div className="d-flex justify-content-between align-items-center mb-4">
               <h1>Edit Table</h1>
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
                               Save Changes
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