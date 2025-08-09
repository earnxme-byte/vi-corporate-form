
import React from 'react';

export const Footer: React.FC = () => {
    return (
        <footer className="mt-12 text-center text-sm text-gray-500 border-t border-gray-200 pt-6">
            <div className="bg-gray-100 p-4 rounded-lg inline-block">
                <p className="font-semibold">Official VI™ Business Agent</p>
                <p>For assistance, contact: Mr. Irfan</p>
                <p>Contact: +91 7566702265</p>
            </div>
            <p className="mt-4">&copy; {new Date().getFullYear()} Vodafone Idea Limited. All Rights Reserved.</p>
        </footer>
    );
};