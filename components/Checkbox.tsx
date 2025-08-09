
import React from 'react';

interface CheckboxProps {
    label: string;
    name: string;
    checked: boolean;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    required?: boolean;
    error?: string;
}

export const Checkbox: React.FC<CheckboxProps> = ({ label, name, checked, onChange, required, error }) => {
    return (
        <div className="flex items-start">
            <div className="flex items-center h-5">
                <input
                    id={name}
                    name={name}
                    type="checkbox"
                    checked={checked}
                    onChange={onChange}
                    className="h-4 w-4 text-red-600 border-gray-300 rounded focus:ring-red-500"
                />
            </div>
            <div className="ml-3 text-sm">
                <label htmlFor={name} className="font-medium text-gray-700">
                    {label} {required && <span className="text-red-500">*</span>}
                </label>
                {error && <p className="text-xs text-red-600">{error}</p>}
            </div>
        </div>
    );
};
