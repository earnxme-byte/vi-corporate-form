import React, { useState } from 'react';
import type { IFormData } from './types';
import { UrgencyLevel } from './types';
import { generateLeadSummary } from './services/geminiService';
import { Header } from './components/Header';
import { FormSection } from './components/FormSection';
import { Input } from './components/Input';
import { RadioGroup } from './components/RadioGroup';
import { Checkbox } from './components/Checkbox';
import { Footer } from './components/Footer';
import { Spinner } from './components/Spinner';
import { DecorativeBackground } from './components/DecorativeBackground';
import additionalServicesOptions, { allServiceOptions } from './data/services';
import { GOOGLE_SCRIPT_URL } from './config';

interface IValidationErrors {
    [key: string]: string;
}

const App: React.FC = () => {
    const [formData, setFormData] = useState<IFormData>({
        companyName: '',
        industry: '',
        companyAddress: '',
        fullName: '',
        designation: '',
        isAuthorised: null,
        authorisedPersonName: '',
        authorisedPersonContact: '',
        contactNumber: '',
        email: '',
        simsRequired: '',
        preferredPlan: '',
        usagePurpose: { staff: false, sales: false, fieldOps: false, other: false },
        otherPurpose: '',
        activationDate: '',
        urgency: '',
        currentProvider: '',
        reasonForSwitching: '',
        specialRequirements: '',
        additionalServices: {},
        consent: false,
    });

    const [errors, setErrors] = useState<IValidationErrors>({});
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [apiResult, setApiResult] = useState<{ summary: string; emailDraft: string } | null>(null);
    const [apiError, setApiError] = useState<string | null>(null);
    const [submittedData, setSubmittedData] = useState<IFormData | null>(null);
    const [copyStatus, setCopyStatus] = useState('Copy for Sheets');
    const [sheetSaveStatus, setSheetSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');


    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            usagePurpose: { ...prev.usagePurpose, [name]: checked },
        }));
    };

    const handleAdditionalServicesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            additionalServices: { ...prev.additionalServices, [name]: checked },
        }));
    };
    
    const validateForm = (): boolean => {
        const newErrors: IValidationErrors = {};
        if (!formData.companyName) newErrors.companyName = 'Company name is mandatory.';
        if (!formData.fullName) newErrors.fullName = 'Full name is mandatory.';
        if (!formData.contactNumber) newErrors.contactNumber = 'Contact number is mandatory.';
        if (!formData.email) newErrors.email = 'Email address is mandatory.';
        else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email address is invalid.';
        if (!formData.simsRequired || Number(formData.simsRequired) <= 0) newErrors.simsRequired = 'Number of SIMs is mandatory and must be greater than 0.';
        if (!formData.urgency) newErrors.urgency = 'Urgency level is mandatory.';
        if (formData.isAuthorised === null) newErrors.isAuthorised = 'Please confirm if you are the authorised person.';
        if (!formData.consent) newErrors.consent = 'You must confirm your authorization to proceed.';
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setApiResult(null);
        setApiError(null);
        setSubmittedData(null);
        setSheetSaveStatus('idle');

        if (!validateForm()) {
            return;
        }

        setIsLoading(true);
        try {
            // Step 1: Generate AI Summary
            const result = await generateLeadSummary(formData);
            setApiResult(result);
            setSubmittedData(formData);

            // Step 2: Save to Google Sheet if URL is configured
            if (GOOGLE_SCRIPT_URL && GOOGLE_SCRIPT_URL.startsWith('https')) {
                setSheetSaveStatus('saving');
                
                const interestedServicesText = Object.entries(formData.additionalServices)
                    .filter(([, isSelected]) => isSelected)
                    .map(([serviceKey]) => allServiceOptions.find(o => o.id === serviceKey)?.label || serviceKey)
                    .join('; ');

                const payload = { ...formData, interestedServicesText, aiSummaryText: result.summary };
                
                // Using 'text/plain' content-type to avoid CORS preflight issues with Google Apps Script
                const response = await fetch(GOOGLE_SCRIPT_URL, {
                    method: 'POST',
                    body: JSON.stringify(payload),
                    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                });

                if (response.ok) {
                    const sheetResult = await response.json();
                    if (sheetResult.result === 'success') {
                        setSheetSaveStatus('success');
                    } else {
                        throw new Error(sheetResult.message || 'Apps Script returned an error.');
                    }
                } else {
                    throw new Error(`Google Sheet API request failed with status: ${response.status}`);
                }
            }
        } catch (error: any) {
            console.error('Error during submission process:', error);
            setApiError(`An error occurred: ${error.message}. Please check your connection, API key, and Google Script setup.`);
            if (error.message.includes('Google Sheet')) {
                setSheetSaveStatus('error');
            }
        } finally {
            setIsLoading(false);
        }
    };
    
    const formatForCsv = (data: string | undefined | null) => {
        if (data === null || data === undefined) return '';
        const str = String(data);
        if (str.includes(',') || str.includes('\n') || str.includes('"')) {
            return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
    };

    const handleDownloadCSV = () => {
        if (!submittedData) return;
        
        const interestedServices = Object.entries(submittedData.additionalServices)
            .filter(([, isSelected]) => isSelected)
            .map(([serviceKey]) => allServiceOptions.find(o => o.id === serviceKey)?.label || serviceKey)
            .join('; ');

        const headers = [
            'Company Name', 'Industry', 'Company Address', 'Full Name', 'Designation',
            'Is Authorised', 'Authorised Person Name', 'Authorised Person Contact',
            'Contact Number', 'Email', 'SIMs Required', 'Preferred Plan',
            'Purpose: Staff', 'Purpose: Sales', 'Purpose: Field Ops', 'Purpose: Other', 'Other Purpose',
            'Activation Date', 'Urgency', 'Current Provider', 'Reason for Switching', 'Special Requirements',
            'Interested Services'
        ];

        const rowData = [
            submittedData.companyName, submittedData.industry, submittedData.companyAddress, submittedData.fullName, submittedData.designation,
            submittedData.isAuthorised ? 'Yes' : 'No', submittedData.authorisedPersonName, submittedData.authorisedPersonContact,
            submittedData.contactNumber, submittedData.email, submittedData.simsRequired, submittedData.preferredPlan,
            submittedData.usagePurpose.staff ? 'Yes' : 'No', submittedData.usagePurpose.sales ? 'Yes' : 'No', submittedData.usagePurpose.fieldOps ? 'Yes' : 'No', submittedData.usagePurpose.other ? 'Yes' : 'No', submittedData.otherPurpose,
            submittedData.activationDate, submittedData.urgency, submittedData.currentProvider, submittedData.reasonForSwitching, submittedData.specialRequirements,
            interestedServices
        ];

        const csvContent = [
            headers.join(','),
            rowData.map(formatForCsv).join(',')
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `VI_Lead_${submittedData.companyName || 'details'}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };
    
    const handleCopyToClipboard = () => {
        if (!submittedData) return;
    
        const interestedServices = Object.entries(submittedData.additionalServices)
            .filter(([, isSelected]) => isSelected)
            .map(([serviceKey]) => allServiceOptions.find(o => o.id === serviceKey)?.label || serviceKey)
            .join('; ');

        const row = [
            submittedData.companyName, submittedData.industry, submittedData.companyAddress, submittedData.fullName, submittedData.designation,
            submittedData.isAuthorised ? 'Yes' : 'No', submittedData.authorisedPersonName, submittedData.authorisedPersonContact,
            submittedData.contactNumber, submittedData.email, submittedData.simsRequired, submittedData.preferredPlan,
            submittedData.usagePurpose.staff ? 'Yes' : 'No', submittedData.usagePurpose.sales ? 'Yes' : 'No', submittedData.usagePurpose.fieldOps ? 'Yes' : 'No', submittedData.usagePurpose.other ? 'Yes' : 'No', submittedData.otherPurpose,
            submittedData.activationDate, submittedData.urgency, submittedData.currentProvider, submittedData.reasonForSwitching, submittedData.specialRequirements,
            interestedServices
        ].join('\t');

        navigator.clipboard.writeText(row).then(() => {
            setCopyStatus('Copied!');
            setTimeout(() => setCopyStatus('Copy for Sheets'), 2000);
        }, (err) => {
            console.error('Could not copy text: ', err);
            alert('Failed to copy data.');
        });
    };


    return (
        <div className="relative min-h-screen bg-gray-50 text-gray-800 flex flex-col items-center py-8 px-4 overflow-x-hidden">
            <DecorativeBackground />
            <div className="w-full max-w-4xl z-10">
                <Header />

                <main>
                    <form onSubmit={handleSubmit} noValidate className="bg-white/80 backdrop-blur-sm p-6 sm:p-8 md:p-10 rounded-xl shadow-lg space-y-8">
                        
                        <FormSection title="Company Information">
                            <Input label="Company Name" name="companyName" value={formData.companyName} onChange={handleChange} required error={errors.companyName} />
                            <Input label="Industry / Nature of Business" name="industry" value={formData.industry} onChange={handleChange} />
                            <Input label="Company Address" name="companyAddress" value={formData.companyAddress} onChange={handleChange} isTextArea />
                        </FormSection>

                        <FormSection title="Contact Person Details">
                            <Input label="Full Name" name="fullName" value={formData.fullName} onChange={handleChange} required error={errors.fullName}/>
                            <Input label="Designation / Role" name="designation" value={formData.designation} onChange={handleChange} />
                            <RadioGroup
                                label="Are you the authorised person to make decisions for corporate connections?"
                                options={[{ label: 'Yes', value: 'yes' }, { label: 'No', value: 'no' }]}
                                onSelect={(val) => setFormData(p => ({ ...p, isAuthorised: val === 'yes' }))}
                                error={errors.isAuthorised}
                                required
                            />
                            {formData.isAuthorised === false && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-red-50 p-4 rounded-lg border border-red-200">
                                    <Input label="Authorised Person's Full Name" name="authorisedPersonName" value={formData.authorisedPersonName} onChange={handleChange} />
                                    <Input label="Authorised Person's Contact" name="authorisedPersonContact" value={formData.authorisedPersonContact} onChange={handleChange} />
                                </div>
                            )}
                            <Input label="Contact Number" name="contactNumber" value={formData.contactNumber} onChange={handleChange} required error={errors.contactNumber} />
                            <Input label="Email Address" name="email" type="email" value={formData.email} onChange={handleChange} required error={errors.email} />
                        </FormSection>

                        <FormSection title="Connection Requirements">
                             <Input label="Number of SIMs Required" name="simsRequired" type="number" value={formData.simsRequired} onChange={handleChange} required error={errors.simsRequired} />
                             <Input label="Preferred Plan Type (if known)" name="preferredPlan" value={formData.preferredPlan} onChange={handleChange} />
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Purpose of Usage</label>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <Checkbox label="Staff communication" name="staff" checked={formData.usagePurpose.staff} onChange={handleCheckboxChange} />
                                    <Checkbox label="Sales team mobility" name="sales" checked={formData.usagePurpose.sales} onChange={handleCheckboxChange} />
                                    <Checkbox label="Field operations" name="fieldOps" checked={formData.usagePurpose.fieldOps} onChange={handleCheckboxChange} />
                                    <Checkbox label="Other" name="other" checked={formData.usagePurpose.other} onChange={handleCheckboxChange} />
                                </div>
                                {formData.usagePurpose.other && (
                                    <div className="mt-4">
                                        <Input label="Please specify other purpose" name="otherPurpose" value={formData.otherPurpose} onChange={handleChange} />
                                    </div>
                                )}
                            </div>
                             <Input label="Expected Activation Date" name="activationDate" type="date" value={formData.activationDate} onChange={handleChange} />
                             <RadioGroup
                                label="Urgency Level"
                                options={Object.values(UrgencyLevel).map(v => ({ label: v, value: v }))}
                                onSelect={(val) => setFormData(p => ({...p, urgency: val as UrgencyLevel}))}
                                required
                                error={errors.urgency}
                             />
                        </FormSection>

                        <FormSection title="Additional Information">
                            <Input label="Current Service Provider (if any)" name="currentProvider" value={formData.currentProvider} onChange={handleChange} />
                            <Input label="Reason for Switching / New Connection" name="reasonForSwitching" value={formData.reasonForSwitching} onChange={handleChange} isTextArea />
                            <Input label="Any Special Requirements (e.g., bulk discounts, short codes, data sharing, billing cycle)" name="specialRequirements" value={formData.specialRequirements} onChange={handleChange} isTextArea />
                        </FormSection>

                        <FormSection title="Which Vi Business services are you interested in? (Select all that apply)">
                            <div className="space-y-6">
                                {additionalServicesOptions.map(group => (
                                    <div key={group.category}>
                                        <h3 className="text-md font-semibold text-gray-800 mb-3 border-b border-gray-200 pb-2">{group.category}</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 pt-2">
                                            {group.options.map(option => (
                                                <div key={option.id} className="flex items-start">
                                                    <div className="flex items-center h-5">
                                                        <input
                                                            id={option.id}
                                                            name={option.id}
                                                            type="checkbox"
                                                            checked={!!formData.additionalServices[option.id]}
                                                            onChange={handleAdditionalServicesChange}
                                                            className="h-4 w-4 text-red-600 border-gray-300 rounded focus:ring-red-500"
                                                        />
                                                    </div>
                                                    <div className="ml-3 text-sm">
                                                        <label htmlFor={option.id} className="font-medium text-gray-900">{option.label}</label>
                                                        <p className="text-gray-500">{option.description}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </FormSection>

                        <FormSection title="Consent & Verification">
                            <Checkbox 
                                label="I confirm that the above details are accurate and I am authorised to request corporate postpaid services on behalf of the company."
                                name="consent"
                                checked={formData.consent}
                                onChange={(e) => setFormData(p => ({ ...p, consent: e.target.checked }))}
                                required
                                error={errors.consent}
                            />
                        </FormSection>
                        
                        <div className="flex justify-end pt-4">
                            <button type="submit" disabled={isLoading} className="w-full sm:w-auto inline-flex justify-center items-center px-8 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:bg-gray-400 disabled:cursor-not-allowed">
                                {isLoading ? <Spinner /> : 'Submit & Get Summary'}
                            </button>
                        </div>
                    </form>

                    {apiError && (
                        <div className="mt-8 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                            <h3 className="font-bold">Error</h3>
                            <p>{apiError}</p>
                        </div>
                    )}
                    
                    {apiResult && submittedData && (
                        <div className="mt-8 p-6 bg-white rounded-xl shadow-lg space-y-6">
                            <h2 className="text-2xl font-bold text-gray-900 border-b pb-2 border-red-200">AI Generated Summary & Draft</h2>
                             <div>
                                <h3 className="text-lg font-semibold text-gray-800 mb-2">Export Lead Data</h3>
                                
                                {GOOGLE_SCRIPT_URL && GOOGLE_SCRIPT_URL.startsWith('https') ? (
                                    <div className="mb-3 text-sm">
                                        {sheetSaveStatus === 'saving' && <p className="text-blue-600 animate-pulse">Saving to Google Sheet...</p>}
                                        {sheetSaveStatus === 'success' && <p className="text-green-600 font-semibold">✔ Successfully saved to Google Sheet!</p>}
                                        {sheetSaveStatus === 'error' && <p className="text-red-600 font-semibold">✘ Failed to save to Google Sheet. Please check your setup and URL in `config.ts`.</p>}
                                    </div>
                                ) : (
                                    <div className="mb-3 p-3 rounded-md text-sm bg-yellow-100 text-yellow-800">
                                        <strong>Note:</strong> To automatically save leads to your Google Sheet, follow the setup instructions and add your Web App URL to the <strong>config.ts</strong> file.
                                    </div>
                                )}
                                
                                <p className="text-sm text-gray-600 mb-3">You can also manually download the data as a CSV or copy it for pasting.</p>
                                <div className="flex flex-col sm:flex-row gap-4">
                                    <button
                                        onClick={handleCopyToClipboard}
                                        className="w-full sm:w-auto inline-flex justify-center items-center px-6 py-2 border border-red-600 text-base font-medium rounded-md shadow-sm text-red-600 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all"
                                    >
                                        {copyStatus}
                                    </button>
                                    <button
                                        onClick={handleDownloadCSV}
                                        className="w-full sm:w-auto inline-flex justify-center items-center px-6 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-gray-700 hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-600"
                                    >
                                        Download as CSV
                                    </button>
                                </div>
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-gray-800 mb-2">Lead Summary for Agent</h3>
                                <div className="p-4 bg-gray-100 rounded-lg whitespace-pre-wrap font-mono text-sm">{apiResult.summary}</div>
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-gray-800 mb-2">Suggested Email to Customer</h3>
                                <div className="p-4 border border-gray-200 rounded-lg bg-gray-50 whitespace-pre-wrap">{apiResult.emailDraft}</div>
                            </div>
                        </div>
                    )}

                </main>

                <Footer />
            </div>
        </div>
    );
};

export default App;