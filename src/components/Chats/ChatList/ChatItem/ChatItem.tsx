import React from "react";
import styles from './ChatItem.module.css';

interface ChatItemProps {
    name: string;
    description: string;
    onClick: () => void;
    date?: string;
}

export const ChatItem = ({ name, description, onClick, date }: ChatItemProps) => {
    const formatDate = (dateStr: string) => {
        const dateObj = new Date(dateStr);
        const now = new Date();

        const pad = (n: number) => n.toString().padStart(2, '0');

        const isToday =
            dateObj.getFullYear() === now.getFullYear() &&
            dateObj.getMonth() === now.getMonth() &&
            dateObj.getDate() === now.getDate();

        if (isToday) {
            return `${pad(dateObj.getHours())}:${pad(dateObj.getMinutes())}`;
        }

        const day = pad(dateObj.getDate());
        const month = pad(dateObj.getMonth() + 1);

        if (dateObj.getFullYear() === now.getFullYear()) {
            return `${day}.${month}`;
        }

        return `${day}.${month}.${dateObj.getFullYear()}`;
    };

    return (
        <div className={styles.container} onClick={onClick}>
            <div className={styles.wrap}>
                <div className={styles.name}>{name}</div>
                {date && <div style={{color: 'black'}}>{formatDate(date)}</div>}
            </div>
            <div className={styles.description}>{description}</div>
        </div>
    );
};
