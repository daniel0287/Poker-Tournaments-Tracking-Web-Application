// src/app/poker/statistics/page.tsx 
"use client";

import { useContext, useEffect, useState } from 'react';
import { AppContext } from '@/state/AppContext';
import TournamentService from '@/services/TournamentService';
import { ITournament } from '@/domain/ITournament';
import Link from 'next/link';

interface TournamentStats {
   totalTournaments: number;
   totalPrizePool: number;
   averagePlayers: number;
   completedTournaments: number;
   upcomingTournaments: number;
}

export default function Statistics() {
   const [tournaments, setTournaments] = useState<ITournament[]>([]);
   const [stats, setStats] = useState<TournamentStats>({
       totalTournaments: 0,
       totalPrizePool: 0,
       averagePlayers: 0,
       completedTournaments: 0,
       upcomingTournaments: 0
   });
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState<string | null>(null);
   const context = useContext(AppContext);

   useEffect(() => {
       const loadData = async () => {
           const jwt = localStorage.getItem('jwt');
           if (!jwt) return;

           try {
               const response = await TournamentService.getAll(jwt);
               if (response.data) {
                   setTournaments(response.data);
                   calculateStats(response.data);
               }
           } catch (error) {
               console.error('Error loading statistics:', error);
               setError('Failed to load statistics');
           } finally {
               setLoading(false);
           }
       };

       loadData();
   }, []);

   const calculateStats = (tournaments: ITournament[]) => {
       const completed = tournaments.filter(t => t.status === 'Completed');
       const upcoming = tournaments.filter(t => 
           ['Draft', 'Scheduled', 'RegistrationOpen'].includes(t.status));

       const totalPrizePool = completed.reduce((sum, t) => sum + t.prizePool, 0);
       const totalPlayers = completed.reduce((sum, t) => sum + t.registeredPlayers, 0);

       setStats({
           totalTournaments: tournaments.length,
           totalPrizePool: totalPrizePool,
           averagePlayers: completed.length ? totalPlayers / completed.length : 0,
           completedTournaments: completed.length,
           upcomingTournaments: upcoming.length
       });
   };

   if (loading) return (
       <div className="d-flex justify-content-center p-5">
           <div className="spinner-border" role="status">
               <span className="visually-hidden">Loading...</span>
           </div>
       </div>
   );

   if (error) return (
       <div className="alert alert-danger" role="alert">
           {error}
       </div>
   );

   return (
       <div className="container">
           <h1 className="mb-4">Tournament Statistics</h1>

           {/* Overall Statistics */}
           <div className="row mb-4">
               <div className="col-md-4">
                   <div className="card bg-light">
                       <div className="card-body">
                           <h5 className="card-title">Total Tournaments</h5>
                           <p className="card-text display-4">{stats.totalTournaments}</p>
                           <div className="text-muted">
                               <small>
                                   {stats.completedTournaments} completed, 
                                   {stats.upcomingTournaments} upcoming
                               </small>
                           </div>
                       </div>
                   </div>
               </div>
               <div className="col-md-4">
                   <div className="card bg-light">
                       <div className="card-body">
                           <h5 className="card-title">Total Prize Pool</h5>
                           <p className="card-text display-4">
                               ${stats.totalPrizePool.toLocaleString()}
                           </p>
                       </div>
                   </div>
               </div>
               <div className="col-md-4">
                   <div className="card bg-light">
                       <div className="card-body">
                           <h5 className="card-title">Average Players</h5>
                           <p className="card-text display-4">
                               {Math.round(stats.averagePlayers)}
                           </p>
                       </div>
                   </div>
               </div>
           </div>

           {/* Recent Tournaments */}
           <div className="card mb-4">
               <div className="card-header">
                   <h3>Recent Tournaments</h3>
               </div>
               <div className="card-body">
                   <div className="table-responsive">
                       <table className="table table-hover">
                           <thead>
                               <tr>
                                   <th>Date</th>
                                   <th>Tournament</th>
                                   <th>Players</th>
                                   <th>Prize Pool</th>
                                   <th>Status</th>
                                   <th>Details</th>
                               </tr>
                           </thead>
                           <tbody>
                               {tournaments
                                   .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                                   .slice(0, 5)
                                   .map(tournament => (
                                       <tr key={tournament.id}>
                                           <td>{new Date(tournament.date).toLocaleDateString()}</td>
                                           <td>{tournament.title}</td>
                                           <td>{tournament.registeredPlayers}/{tournament.maxPlayers}</td>
                                           <td>${tournament.prizePool.toLocaleString()}</td>
                                           <td>
                                               <span className={`badge bg-${getStatusColor(tournament.status)}`}>
                                                   {tournament.status}
                                               </span>
                                           </td>
                                           <td>
                                               <Link
                                                   href={`/poker/statistics/${tournament.id}`}
                                                   className="btn btn-sm btn-primary"
                                               >
                                                   View Stats
                                               </Link>
                                           </td>
                                       </tr>
                                   ))}
                           </tbody>
                       </table>
                   </div>
               </div>
           </div>
       </div>
   );
}

function getStatusColor(status: string): string {
   switch (status) {
       case 'RegistrationOpen': return 'success';
       case 'Running': return 'primary';
       case 'Completed': return 'secondary';
       case 'Cancelled': return 'danger';
       default: return 'info';
   }
}