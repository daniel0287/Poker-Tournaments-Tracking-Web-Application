"use client";

import { ITable } from '@/domain/ITable';
import { IUserInTournament } from '@/domain/IUserInTournament';

interface TablesListProps {
    tables: ITable[];
    players: IUserInTournament[];
    selectedTable: string | null;
    onTableSelect: (tableId: string | null) => void;
    onTableBalance: () => void;
}

export default function TablesList({ 
    tables, 
    players, 
    selectedTable, 
    onTableSelect,
    onTableBalance 
}: TablesListProps) {
    const getPlayersAtTable = (tableId: string): IUserInTournament[] => {
        return players.filter(p => p.tableId === tableId && p.isActive);
    };

    const calculateTableImbalance = () => {
        const activeTables = tables.filter(t => t.isActive);
        if (activeTables.length <= 1) return false;

        const playersPerTable = activeTables.map(t => getPlayersAtTable(t.id).length);
        const maxPlayers = Math.max(...playersPerTable);
        const minPlayers = Math.min(...playersPerTable);

        return maxPlayers - minPlayers > 1;
    };

    return (
        <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
                <h5 className="card-title mb-0">Tables</h5>
                {calculateTableImbalance() && (
                    <button 
                        className="btn btn-warning btn-sm"
                        onClick={onTableBalance}
                    >
                        Balance Tables
                    </button>
                )}
            </div>
            <div className="card-body">
                <div className="list-group">
                    {tables
                        .filter(t => t.isActive)
                        .sort((a, b) => a.number - b.number)
                        .map(table => {
                            const tablePlayers = getPlayersAtTable(table.id);
                            return (
                                <button
                                    key={table.id}
                                    className={`list-group-item list-group-item-action ${
                                        selectedTable === table.id ? 'active' : ''
                                    }`}
                                    onClick={() => onTableSelect(
                                        selectedTable === table.id ? null : table.id
                                    )}
                                >
                                    <div className="d-flex justify-content-between align-items-center">
                                        <div>
                                            <h6 className="mb-0">Table {table.number}</h6>
                                            <small>
                                                {tablePlayers.length} / {table.maxSeats} players
                                            </small>
                                        </div>
                                        {table.isBalancingTable && (
                                            <span className="badge bg-warning">Balancing</span>
                                        )}
                                    </div>
                                </button>
                            );
                        })}
                </div>
            </div>
        </div>
    );
}