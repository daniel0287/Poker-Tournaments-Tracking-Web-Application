"use client";

import { ITable } from "@/domain/ITable";
import TableService from "@/services/TableService";
import { useEffect, useState } from "react";
import Link from 'next/link';

export default function AdminTables() {
   const [tables, setTables] = useState<ITable[]>([]);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState<string | null>(null);

   useEffect(() => {
       const loadTables = async () => {
           const jwt = localStorage.getItem('jwt');
           if (!jwt) return;

           try {
               const response = await TableService.getAll(jwt);
               if (response.data) {
                   setTables(response.data);
               }
           } catch (error) {
               console.error('Error:', error);
               setError('Failed to load tables');
           } finally {
               setLoading(false);
           }
       };

       loadTables();
   }, []);

   const handleDelete = async (id: string) => {
       if (!confirm('Are you sure you want to delete this table?')) return;
       
       const jwt = localStorage.getItem('jwt');
       if (!jwt) return;

       try {
           await TableService.delete(jwt, id);
           setTables(prev => prev.filter(t => t.id !== id));
       } catch (error) {
           console.error('Error deleting table:', error);
           setError('Failed to delete table');
       }
   };

   if (loading) return <div className="loading-spinner">Loading...</div>;

   return (
       <div className="container">
           <div className="d-flex justify-content-between align-items-center mb-4">
               <h1>Tables</h1>
               <Link href="/poker/admin/tables/create" className="btn btn-primary">
                   Create New Table
               </Link>
           </div>

           {error && <div className="alert alert-danger">{error}</div>}

           <div className="card">
               <div className="table-responsive">
                   <table className="table table-striped table-hover mb-0">
                       <thead>
                           <tr>
                               <th>Tournament</th>
                               <th>Table Number</th>
                               <th>Max Seats</th>
                               <th>Status</th>
                               <th>Players</th>
                               <th>Actions</th>
                           </tr>
                       </thead>
                       <tbody>
                           {tables.map(table => (
                               <tr key={table.id}>
                                   <td>{table.tournament?.title}</td>
                                   <td>#{table.number}</td>
                                   <td>{table.maxSeats}</td>
                                   <td>
                                       <span className={`badge bg-${table.isActive ? 'success' : 'secondary'}`}>
                                           {table.isActive ? 'Active' : 'Inactive'}
                                       </span>
                                   </td>
                                   <td>
                                       {table.playersAtTable?.length || 0}/{table.maxSeats}
                                   </td>
                                   <td>
                                       <div className="btn-group">
                                           <Link 
                                               href={`/poker/admin/tables/edit/${table.id}`}
                                               className="btn btn-sm btn-outline-primary"
                                           >
                                               Edit
                                           </Link>
                                           <button 
                                                onClick={() => handleDelete(table.id)}
                                                className="btn btn-sm btn-outline-danger"
                                                disabled={(table.playersAtTable?.length ?? 0) > 0}
                                            >
                                                Delete
                                            </button>
                                       </div>
                                   </td>
                               </tr>
                           ))}
                       </tbody>
                   </table>
               </div>
           </div>
       </div>
   );
}