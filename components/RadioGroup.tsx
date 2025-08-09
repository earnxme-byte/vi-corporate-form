
import React from 'react';

interface RadioOption {
    label: string;
    value: string;
}

interface RadioGroupProps {
    label: string;
    options: RadioOption[];
    onSelect: (value: string) => void;
    required?: boolean;
    error?: string;
}

export const RadioGroup: React.FC<RadioGroupProps> = ({ label, options, onSelect, required, error }) => {
    return (
        <fieldset>
            <legend className="block text-sm font-medium text-gray-700 mb-2">
                {label} {required && <span className="text-red-500">*</span>}
            </legend>
            <div className="flex flex-wrap gap-x-6 gap-y-2">
                {options.map((option) => (
                    <div key={option.value} className="flex items-center">
                        <input
                            id={`${label}-${option.value}`}
                            name={label}
                            type="radio"
                            value={option.value}
                            onChange={(e) => onSelect(e.target.value)}
                            className="h-4 w-4 text-red-600 border-gray-300 focus:ring-red-500"
                        />
                        <label htmlFor={`${label}-${option.value}`} className="ml-2 block text-sm text-gray-900">
                            {option.label}
                        </label>
                    </div>
                ))}
            </div>
             {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
        </fieldset>
    );
};
