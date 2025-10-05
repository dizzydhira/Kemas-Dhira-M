
import React from 'react';
import type { Message } from '../types';

interface MessageBoxProps {
    message: string;
    type: Message['type'];
}

export const MessageBox: React.FC<MessageBoxProps> = ({ message, type }) => {
    const baseClasses = "fixed top-5 left-1/2 -translate-x-1/2 px-6 py-3 rounded-lg shadow-lg z-50 text-sm font-semibold border";
    
    const typeClasses = {
        success: "bg-green-100 text-green-800 border-green-200",
        error: "bg-red-100 text-red-800 border-red-200",
        info: "bg-blue-100 text-blue-800 border-blue-200",
    };

    return (
        <div className={`${baseClasses} ${typeClasses[type]}`}>
            {message}
        </div>
    );
};