import React, { useState, useCallback } from 'react';
import { deidentifyText } from './services/geminiService';
import { SAMPLE_PATIENT_NOTES } from './constants';

// Helper Icon Components (defined outside App to prevent re-creation on render)
const WandIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 5.5l-1.5 1.5M12.5 12.5l-1.5 1.5M6.5 19.5l-1.5 1.5M18 13l-1.5-1.5M21 10l-1.5-1.5" />
    </svg>
);

const DocumentIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
);

const TrashIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
);

const LoadingSpinner: React.FC = () => (
    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);

const App: React.FC = () => {
    const [originalNotes, setOriginalNotes] = useState<string>('');
    const [deidentifiedNotes, setDeidentifiedNotes] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleDeidentify = useCallback(async () => {
        if (!originalNotes.trim()) {
            setError("Please enter some patient notes to de-identify.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setDeidentifiedNotes('');

        const result = await deidentifyText(originalNotes);
        
        if (result.startsWith('Error')) {
            setError(result);
        } else {
            setDeidentifiedNotes(result);
        }
        setIsLoading(false);
    }, [originalNotes]);

    const handleUseSampleData = () => {
        setOriginalNotes(SAMPLE_PATIENT_NOTES);
        setDeidentifiedNotes('');
        setError(null);
    };

    const handleClear = () => {
        setOriginalNotes('');
        setDeidentifiedNotes('');
        setError(null);
    };

    return (
        <div className="min-h-screen bg-slate-100 text-slate-800 font-sans p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                <header className="text-center mb-8">
                    <h1 className="text-4xl font-bold text-slate-900">Patient Note De-Identifier</h1>
                    <p className="mt-2 text-lg text-slate-600">
                        Securely remove sensitive PII & PHI from clinical text using Gemini.
                    </p>
                </header>

                <div className="bg-white rounded-xl shadow-lg p-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Input Section */}
                        <div className="flex flex-col">
                            <label htmlFor="original-notes" className="text-lg font-semibold mb-2 text-slate-700">
                                Original Notes
                            </label>
                            <textarea
                                id="original-notes"
                                value={originalNotes}
                                onChange={(e) => setOriginalNotes(e.target.value)}
                                placeholder="Paste or type patient notes here..."
                                className="flex-grow w-full p-4 border border-slate-200 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow duration-200 resize-none bg-white text-slate-900 placeholder:text-slate-400"
                                rows={20}
                            />
                            <div className="flex flex-wrap gap-2 mt-4">
                                <button
                                    onClick={handleDeidentify}
                                    disabled={isLoading || !originalNotes.trim()}
                                    className="flex items-center justify-center px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors duration-200"
                                >
                                    {isLoading ? <LoadingSpinner /> : <WandIcon className="w-5 h-5 mr-2" />}
                                    {isLoading ? 'Processing...' : 'De-identify'}
                                </button>
                                <button
                                    onClick={handleUseSampleData}
                                    className="flex items-center px-4 py-2 bg-slate-200 text-slate-700 font-semibold rounded-lg hover:bg-slate-300 transition-colors duration-200"
                                >
                                    <DocumentIcon className="w-5 h-5 mr-2" />
                                    Use Sample Data
                                </button>
                                <button
                                    onClick={handleClear}
                                    className="flex items-center px-4 py-2 bg-red-100 text-red-700 font-semibold rounded-lg hover:bg-red-200 transition-colors duration-200"
                                >
                                    <TrashIcon className="w-5 h-5 mr-2" />
                                    Clear
                                </button>
                            </div>
                        </div>

                        {/* Output Section */}
                        <div className="flex flex-col">
                            <label htmlFor="deidentified-notes" className="text-lg font-semibold mb-2 text-slate-700">
                                De-identified Notes
                            </label>
                            <div className="relative flex-grow">
                                <textarea
                                    id="deidentified-notes"
                                    value={deidentifiedNotes}
                                    readOnly
                                    placeholder="De-identified text will appear here..."
                                    className="w-full h-full p-4 border border-slate-300 rounded-lg bg-slate-50 shadow-sm resize-none"
                                    rows={20}
                                />
                                {isLoading && (
                                    <div className="absolute inset-0 bg-white/70 flex items-center justify-center rounded-lg">
                                        <div className="text-center">
                                            <svg className="animate-spin mx-auto h-10 w-10 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            <p className="mt-2 font-semibold text-slate-600">Analyzing and redacting...</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                            {error && (
                                <div className="mt-4 p-3 bg-red-100 border border-red-300 text-red-800 rounded-lg text-sm">
                                    <strong>Error:</strong> {error}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <footer className="text-center mt-8 text-slate-500 text-sm">
                    <p>Powered by Google Gemini. This is a demonstration tool. Always verify results before use in a clinical setting.</p>
                </footer>
            </div>
        </div>
    );
};

export default App;
