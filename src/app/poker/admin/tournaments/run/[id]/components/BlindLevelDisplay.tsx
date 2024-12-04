"use client";

import { IBlindLevel } from '@/domain/IBlindLevel';

interface BlindLevelDisplayProps {
    level: IBlindLevel;
    onLevelChange: () => void;
}

export default function BlindLevelDisplay({ level, onLevelChange }: BlindLevelDisplayProps) {
    return (
        <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
                <h5 className="card-title mb-0">Current Level</h5>
                <span className="badge bg-primary">Level {level.level}</span>
            </div>
            <div className="card-body">
                <div className="row text-center">
                    <div className="col">
                        <div className="mb-2">Small Blind</div>
                        <h3>{level.smallBlind.toLocaleString()}</h3>
                    </div>
                    <div className="col">
                        <div className="mb-2">Big Blind</div>
                        <h3>{level.bigBlind.toLocaleString()}</h3>
                    </div>
                    {level.ante && level.ante > 0 && (
                        <div className="col">
                            <div className="mb-2">Ante</div>
                            <h3>{level.ante.toLocaleString()}</h3>
                        </div>
                    )}
                </div>
            </div>
            <div className="card-footer text-center">
                <button 
                    className="btn btn-outline-primary"
                    onClick={onLevelChange}
                >
                    Next Level
                </button>
            </div>
        </div>
    );
}