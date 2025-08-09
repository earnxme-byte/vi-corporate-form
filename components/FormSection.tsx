
import React from 'react';

interface FormSectionProps {
    title: string;
    children: React.ReactNode;
}

export const FormSection: React.FC<FormSectionProps> = ({ title, children }) => {
    return (
        <fieldset className="border-t border-gray-200 pt-6">
            <legend className="text-lg font-semibold text-gray-800 mb-4">{title}</legend>
            <div className="space-y-6">
                {children}
            </div>
        </fieldset>
    );
};
