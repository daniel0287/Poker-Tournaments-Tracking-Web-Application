"use client";

import { IUserInTournament } from '@/domain/IUserInTournament';
import { ITable } from '@/domain/ITable';
import { useState } from 'react';

interface PlayersListProps {
    players: IUserInTournament[];
    tables: ITable[];
    selectedTable: string | null;
    onPlayerEliminate: (playerId: string) => void;
    onPlayerMove: () => void;
}

export default function PlayersList({
    players,
    tables,
    selectedTable,
    onPlayerEliminate,
    onPlayerMove
}: PlayersListProps) {
    const [search, setSearch] = useState('');

    const filteredPlayers = players.filter(player => {
        const nameMatch = `${player.appUser?.firstName} ${player.appUser?.lastName}`
            .toLowerCase()
            .includes(search.toLowerCase());
        const tableMatch = selectedTable ? player.tableId === selectedTable : true;
        return nameMatch && tableMatch && player.isActive;
    });

    const getTableNumber = (tableId: string | undefined) => {
        if (!tableId) return '-';
        const table = tables.find(t => t.id === tableId);
        return table ? table.number : '-';
    };

    return (
        <div className="card">
            <div className="card-header">
                <h5 className="card-title mb-0">Active Players</h5>
            </div>
            <div className="card-body">
                <div className="mb-3">
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Search players..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <div className="table-responsive">
                    <table className="table table-hover">
                        <thead>
                            <tr>
                                <th>Player</th>
                                <th>Table</th>
                                <th>Position</th>
                                <th>Chips</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredPlayers
                                .sort((a, b) => (b.chipCount || 0) - (a.chipCount || 0))
                                .map(player => (
                                    <tr key={player.id}>
                                        <td>
                                            {player.appUser?.firstName} {player.appUser?.lastName}
                                        </td>
                                        <td>{getTableNumber(player.tableId)}</td>
                                        <td>{player.tablePosition || '-'}</td>
                                        <td>{player.chipCount?.toLocaleString() || 0}</td>
                                        <td>
                                            <div className="btn-group btn-group-sm">
                                                <button
                                                    className="btn btn-outline-danger"
                                                    onClick={() => onPlayerEliminate(player.id)}
                                                >
                                                    Eliminate
                                                </button>
                                                <button
                                                    className="btn btn-outline-primary"
                                                    onClick={() => onPlayerMove()}
                                                >
                                                    Move
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            {filteredPlayers.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="text-center">
                                        No active players found
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            <div className="card-footer">
                <small className="text-muted">
                    Total Active Players: {filteredPlayers.length}
                </small>
            </div>
        </div>
    );
}