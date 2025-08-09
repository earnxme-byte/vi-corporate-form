
import React from 'react';

interface InputProps {
    label: string;
    name: string;
    value: string | number;
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    type?: 'text' | 'email' | 'number' | 'date';
    isTextArea?: boolean;
    required?: boolean;
    error?: string;
}

export const Input: React.FC<InputProps> = ({
    label,
    name,
    value,
    onChange,
    type = 'text',
    isTextArea = false,
    required = false,
    error
}) => {
    const baseClasses = "block w-full px-3 py-2 bg-white border rounded-md shadow-sm placeholder-gray-400 focus:outline-none sm:text-sm";
    const normalClasses = "border-gray-300 focus:ring-red-500 focus:border-red-500";
    const errorClasses = "border-red-500 text-red-900 placeholder-red-300 focus:ring-red-500 focus:border-red-500";

    const commonProps = {
        id: name,
        name: name,
        value: value,
        onChange: onChange,
        className: `${baseClasses} ${error ? errorClasses : normalClasses}`,
        'aria-invalid': !!error,
        'aria-describedby': error ? `${name}-error` : undefined
    };

    return (
        <div>
            <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
                {label} {required && <span className="text-red-500">*</span>}
            </label>
            {isTextArea ? (
                <textarea {...commonProps} rows={3}></textarea>
            ) : (
                <input {...commonProps} type={type} min={type === 'number' ? 0 : undefined} />
            )}
            {error && <p id={`${name}-error`} className="mt-1 text-xs text-red-600">{error}</p>}
        </div>
    );
};
