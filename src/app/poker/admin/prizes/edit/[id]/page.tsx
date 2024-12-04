"use client";

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import PrizeService from '@/services/PrizeService';
import PlacementService from '@/services/PlacementService';
import { IPrize } from '@/domain/IPrize';
import { IPlacement } from '@/domain/IPlacement';
import Link from 'next/link';

export default function EditPrize() {
   const router = useRouter();
   const params = useParams();
   const prizeId = params.id as string;

   const [loading, setLoading] = useState(true);
   const [error, setError] = useState<string | null>(null);
   const [placements, setPlacements] = useState<IPlacement[]>([]);
   const [formData, setFormData] = useState<IPrize>({
       id: '',
       placementId: '',
       type: 'Cash',
       amount: 0,
       name: '',
       description: ''
   });

   useEffect(() => {
       const loadData = async () => {
           const jwt = localStorage.getItem('jwt');
           if (!jwt) return;

           try {
               const [prizeResponse, placementsResponse] = await Promise.all([
                   PrizeService.getById(jwt, prizeId),
                   PlacementService.getAll(jwt)
               ]);

               if (prizeResponse.data) {
                   setFormData(prizeResponse.data);
               }
               if (placementsResponse.data) {
                   setPlacements(placementsResponse.data);
               }
           } catch (error) {
               console.error('Error loading data:', error);
               setError('Failed to load prize data');
           } finally {
               setLoading(false);
           }
       };

       loadData();
   }, [prizeId]);

   const handleSubmit = async (e: React.FormEvent) => {
       e.preventDefault();
       const jwt = localStorage.getItem('jwt');
       if (!jwt) return;

       try {
           const response = await PrizeService.update(jwt, prizeId, {
               ...formData,
               amount: Number(formData.amount)
           });

           if (response.data) {
               router.push('/poker/admin/prizes');
           } else {
               setError('Failed to update prize');
           }
       } catch (error) {
           console.error('Error updating prize:', error);
           setError('An error occurred while updating the prize');
       }
   };

   const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
       const { name, value } = e.target;
       setFormData(prev => ({
           ...prev,
           [name]: value
       }));
   };

   if (loading) return <div>Loading...</div>;

   return (
       <div className="container">
           <div className="d-flex justify-content-between align-items-center mb-4">
               <h1>Edit Prize</h1>
               <Link href="/poker/admin/prizes" className="btn btn-secondary">
                   Back to List
               </Link>
           </div>

           {error && <div className="alert alert-danger">{error}</div>}

           <div className="card">
               <div className="card-body">
                   <form onSubmit={handleSubmit}>
                       <div className="mb-3">
                           <label className="form-label">Placement</label>
                           <select
                               className="form-select"
                               name="placementId"
                               value={formData.placementId}
                               onChange={handleChange}
                               required
                           >
                               <option value="">Select placement...</option>
                               {placements.map(placement => (
                                   <option key={placement.id} value={placement.id}>
                                       Position #{placement.number} - {placement.tournament?.title}
                                   </option>
                               ))}
                           </select>
                       </div>

                       <div className="mb-3">
                           <label className="form-label">Prize Type</label>
                           <select
                               className="form-select"
                               name="type"
                               value={formData.type}
                               onChange={handleChange}
                               required
                           >
                               <option value="Cash">Cash</option>
                               <option value="Trophy">Trophy</option>
                               <option value="Ticket">Tournament Ticket</option>
                               <option value="Other">Other</option>
                           </select>
                       </div>

                       <div className="mb-3">
                           <label className="form-label">Prize Name</label>
                           <input
                               type="text"
                               className="form-control"
                               name="name"
                               value={formData.name}
                               onChange={handleChange}
                               required
                               maxLength={100}
                           />
                       </div>

                       <div className="mb-3">
                           <label className="form-label">Amount</label>
                           <div className="input-group">
                               <span className="input-group-text">$</span>
                               <input
                                   type="number"
                                   className="form-control"
                                   name="amount"
                                   value={formData.amount}
                                   onChange={handleChange}
                                   required
                                   min={0}
                                   step={0.01}
                               />
                           </div>
                       </div>

                       <div className="mb-3">
                           <label className="form-label">Description</label>
                           <textarea
                               className="form-control"
                               name="description"
                               value={formData.description}
                               onChange={handleChange}
                               rows={3}
                               maxLength={500}
                           />
                       </div>

                       <div className="d-flex gap-2">
                           <button type="submit" className="btn btn-primary">
                               Save Changes
                           </button>
                           <Link href="/poker/admin/prizes" className="btn btn-secondary">
                               Cancel
                           </Link>
                       </div>
                   </form>
               </div>
           </div>
       </div>
   );
}