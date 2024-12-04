// src/app/poker/statistics/[id]/page.tsx
"use client";

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import TournamentService from '@/services/TournamentService';
import { ITournament } from '@/domain/ITournament';
import { IUserInTournament } from '@/domain/IUserInTournament';
import Link from 'next/link';

interface TournamentStatistics {
   totalPlayers: number;
   averageChipStack: number;
   totalRebuys: number;
   totalAddOns: number;
   prizePool: number;
   duration: string;
   eliminationRate: number;
   averagePosition: number;
}

export default function TournamentStatistics() {
   const [tournament, setTournament] = useState<ITournament | null>(null);
   const [players, setPlayers] = useState<IUserInTournament[]>([]);
   const [stats, setStats] = useState<TournamentStatistics | null>(null);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState<string | null>(null);
   const params = useParams();
   const tournamentId = params.id as string;

   useEffect(() => {
       const loadData = async () => {
           const jwt = localStorage.getItem('jwt');
           if (!jwt) return;

           try {
               const [tournamentResponse, playersResponse] = await Promise.all([
                   TournamentService.getById(jwt, tournamentId),
                   TournamentService.getUserInTournaments(tournamentId, jwt)
               ]);

               if (tournamentResponse.data) {
                   setTournament(tournamentResponse.data);
               }
               if (playersResponse.data) {
                   setPlayers(playersResponse.data);
                   calculateStats(playersResponse.data, tournamentResponse.data!);
               }
           } catch (error) {
               console.error('Error loading tournament statistics:', error);
               setError('Failed to load tournament statistics');
           } finally {
               setLoading(false);
           }
       };

       loadData();
   }, [tournamentId]);

   const calculateStats = (players: IUserInTournament[], tournament: ITournament) => {
       const activePlayers = players.filter(p => p.isActive);
       const totalChips = activePlayers.reduce((sum, p) => sum + (p.chipCount || 0), 0);
       const totalRebuys = players.reduce((sum, p) => sum + p.rebuyCount, 0);
       const totalAddOns = players.filter(p => p.hasAddOn).length;

       const startTime = new Date(tournament.startTime);
       const endTime = tournament.status === 'Completed' 
           ? new Date(tournament.endTime)
           : new Date();
       const duration = endTime.getTime() - startTime.getTime();
       const hours = Math.floor(duration / (1000 * 60 * 60));
       const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60));

       const eliminatedPlayers = players.filter(p => !p.isActive).length;
       const eliminationRate = eliminatedPlayers / tournament.registeredPlayers;

       const positions = players
           .filter(p => p.finalPosition)
           .map(p => p.finalPosition || 0);
       const averagePosition = positions.length > 0 
           ? positions.reduce((a, b) => a + b) / positions.length 
           : 0;

       setStats({
           totalPlayers: tournament.registeredPlayers,
           averageChipStack: activePlayers.length ? totalChips / activePlayers.length : 0,
           totalRebuys,
           totalAddOns,
           prizePool: tournament.prizePool,
           duration: `${hours}h ${minutes}m`,
           eliminationRate,
           averagePosition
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

   if (!tournament || !stats) return (
       <div className="alert alert-warning" role="alert">
           Tournament not found
       </div>
   );

   return (
       <div className="container">
           <nav aria-label="breadcrumb" className="mt-3">
               <ol className="breadcrumb">
                   <li className="breadcrumb-item">
                       <Link href="/poker/statistics">Statistics</Link>
                   </li>
                   <li className="breadcrumb-item active">{tournament.title}</li>
               </ol>
           </nav>

           <h1 className="mb-4">{tournament.title} Statistics</h1>

           {/* Tournament Info */}
           <div className="card mb-4">
               <div className="card-body">
                   <div className="row">
                       <div className="col-md-6">
                           <p><strong>Date:</strong> {new Date(tournament.date).toLocaleDateString()}</p>
                           <p><strong>Location:</strong> {tournament.location?.address}</p>
                           <p><strong>Type:</strong> {tournament.tournamentType?.name}</p>
                           <p><strong>Duration:</strong> {stats.duration}</p>
                       </div>
                       <div className="col-md-6">
                           <p><strong>Buy-in:</strong> ${tournament.buyIn}</p>
                           <p><strong>Prize Pool:</strong> ${stats.prizePool.toLocaleString()}</p>
                           <p><strong>Status:</strong> {tournament.status}</p>
                       </div>
                   </div>
               </div>
           </div>

           {/* Statistics Grid */}
           <div className="row mb-4">
               <div className="col-md-3">
                   <div className="card">
                       <div className="card-body">
                           <h6 className="card-title">Total Players</h6>
                           <p className="card-text h3">{stats.totalPlayers}</p>
                       </div>
                   </div>
               </div>
               <div className="col-md-3">
                   <div className="card">
                       <div className="card-body">
                           <h6 className="card-title">Average Stack</h6>
                           <p className="card-text h3">
                               {Math.round(stats.averageChipStack).toLocaleString()}
                           </p>
                       </div>
                   </div>
               </div>
               <div className="col-md-3">
                   <div className="card">
                       <div className="card-body">
                           <h6 className="card-title">Rebuys/Add-ons</h6>
                           <p className="card-text h3">
                               {stats.totalRebuys}/{stats.totalAddOns}
                           </p>
                       </div>
                   </div>
               </div>
               <div className="col-md-3">
                   <div className="card">
                       <div className="card-body">
                           <h6 className="card-title">Elimination Rate</h6>
                           <p className="card-text h3">
                               {(stats.eliminationRate * 100).toFixed(1)}%
                           </p>
                       </div>
                   </div>
               </div>
           </div>

           {/* Player Statistics */}
           <div className="card mb-4">
               <div className="card-header">
                   <h3>Player Statistics</h3>
               </div>
               <div className="card-body">
                   <div className="table-responsive">
                       <table className="table">
                           <thead>
                               <tr>
                                   <th>Player</th>
                                   <th>Status</th>
                                   <th>Chips</th>
                                   <th>Rebuys</th>
                                   <th>Add-on</th>
                                   <th>Position</th>
                               </tr>
                           </thead>
                           <tbody>
                               {players.map(player => (
                                   <tr key={player.id}>
                                       <td>
                                           {`${player.appUser?.firstName} ${player.appUser?.lastName}`}
                                       </td>
                                       <td>
                                           <span className={`badge bg-${player.isActive ? 'success' : 'danger'}`}>
                                               {player.isActive ? 'Active' : 'Eliminated'}
                                           </span>
                                       </td>
                                       <td>{player.chipCount?.toLocaleString() || '-'}</td>
                                       <td>{player.rebuyCount}</td>
                                       <td>{player.hasAddOn ? 'Yes' : 'No'}</td>
                                       <td>{player.finalPosition || '-'}</td>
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