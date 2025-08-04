import React, { ReactNode } from "react";
import styles from './DialogTime.module.css';
import clsx from 'clsx';

interface DialogTimeProps {
    time: string;
    type: 'left' | 'right';
    children: ReactNode;
}

export const DialogTime = ({ time, type, children }: DialogTimeProps) => {
    const formatTime = (isoString: string): string => {
        const date = new Date(isoString);
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        return `${hours}:${minutes}`;
    };

    const formattedTime = formatTime(time)
    return (
        <div className={styles.container}>
            <div className={styles.bubbles}>
                {children}
            </div>
            <div
                className={clsx(
                    styles.time,
                    type === 'left' ? styles.timeLeft : styles.timeRight
                )}
            >
                {formattedTime}
            </div>
        </div>
    )
}
