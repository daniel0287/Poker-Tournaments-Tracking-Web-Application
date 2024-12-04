"use client";

import { ITournament } from "@/domain/ITournament";
import TournamentService from "@/services/TournamentService";
import { useEffect, useState } from "react";
import Link from 'next/link';

export default function AdminTournaments() {
   const [tournaments, setTournaments] = useState<ITournament[]>([]);
   const [loading, setLoading] = useState(true);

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
           } finally {
               setLoading(false);
           }
       };

       loadTournaments();
   }, []);

   const handleDeleteTournament = async (id: string) => {
       if (!confirm('Are you sure you want to delete this tournament?')) return;
       
       const jwt = localStorage.getItem('jwt');
       if (!jwt) return;

       try {
           await TournamentService.delete(jwt, id);
           setTournaments(tournaments.filter(t => t.id !== id));
       } catch (error) {
           console.error('Error deleting tournament:', error);
       }
   };

   if (loading) return <div>Loading...</div>;

   return (
       <div>
           <h1>Manage Tournaments</h1>
           <Link href="/poker/admin/tournaments/create" className="btn btn-primary mb-3">
               Create New Tournament
           </Link>
           
           <table className="table">
               <thead>
                   <tr>
                       <th>Title</th>
                       <th>Date</th>
                       <th>Location</th>
                       <th>Status</th>
                       <th>Players</th>
                       <th>Actions</th>
                   </tr>
               </thead>
               <tbody>
                   {tournaments.map(tournament => (
                       <tr key={tournament.id}>
                           <td>{tournament.title}</td>
                           <td>{new Date(tournament.date).toLocaleDateString()}</td>
                           <td>{tournament.location?.address}</td>
                           <td>{tournament.status}</td>
                           <td>{tournament.registeredPlayers}/{tournament.maxPlayers}</td>
                           <td>
                               <Link href={`/poker/admin/tournaments/edit/${tournament.id}`} 
                                     className="btn btn-sm btn-primary me-2">
                                   Edit
                               </Link>
                               <button onClick={() => handleDeleteTournament(tournament.id)}
                                       className="btn btn-sm btn-danger">
                                   Delete
                               </button>
                           </td>
                       </tr>
                   ))}
               </tbody>
           </table>
       </div>
   );
}
