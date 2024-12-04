"use client";

import { useState, useEffect } from 'react';
import { IBlindLevel } from '@/domain/IBlindLevel';

interface TournamentTimerProps {
    level: IBlindLevel;
    onLevelComplete: () => void;
    isPaused: boolean;
}

export default function TournamentTimer({ level, onLevelComplete, isPaused }: TournamentTimerProps) {
    const [timeLeft, setTimeLeft] = useState<number>(0);

    useEffect(() => {
        // Calculate initial time left
        const end = level.endTime ? new Date(level.endTime) : new Date(new Date(level.startTime).getTime() + (20 * 60 * 1000)); // Default 20 minutes
        const now = new Date();
        const difference = end.getTime() - now.getTime();
        setTimeLeft(Math.max(0, Math.floor(difference / 1000)));
    }, [level]);

    useEffect(() => {
        if (isPaused || timeLeft <= 0) return;

        const timerId = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timerId);
                    onLevelComplete();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timerId);
    }, [timeLeft, isPaused, onLevelComplete]);

    const formatTime = (seconds: number): string => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    };

    return (
        <div className="tournament-timer">
            <div className="card bg-light">
                <div className="card-body text-center">
                    <h3 className="display-4 mb-0">
                        {formatTime(timeLeft)}
                    </h3>
                    <p className="text-muted mb-0">
                        {isPaused ? 'PAUSED' : 'Time Remaining'}
                    </p>
                </div>
            </div>
        </div>
    );
}