import React, { useState } from 'react';
import type { TailoredContent, GenerationConfig } from '../types';
import { PencilIcon } from './icons/PencilIcon';
import { SparklesIcon } from './icons/SparklesIcon';

interface ReviewAndEditProps {
  content: TailoredContent;
  onCreateFinalResume: (editedContent: TailoredContent) => void;
  onEditInputs: () => void;
  config: GenerationConfig;
}

export const ReviewAndEdit: React.FC<ReviewAndEditProps> = ({ content, onCreateFinalResume, onEditInputs, config }) => {
  const [editedContent, setEditedContent] = useState<TailoredContent>(content);

  const handleChange = (field: keyof TailoredContent, value: string) => {
    setEditedContent(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    onCreateFinalResume(editedContent);
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto animate-fade-in">
        <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-800 dark:text-white">Review & Edit AI Suggestions</h2>
            <p className="mt-2 text-gray-600 dark:text-gray-300">The AI has generated the content you requested. Make any desired edits below before creating the final resume.</p>
        </div>

        {config.generateCoverLetter && (
            <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
                <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">Cover Letter</h3>
                <textarea
                  value={editedContent.coverLetter || ''}
                  onChange={(e) => handleChange('coverLetter', e.target.value)}
                  className="w-full h-48 p-4 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 transition-shadow duration-200"
                />
            </div>
        )}

        {config.generateEmail && (
            <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
                <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">Email</h3>
                <textarea
                  value={editedContent.email || ''}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className="w-full h-48 p-4 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 transition-shadow duration-200"
                />
            </div>
        )}
        
        {config.showSuggestions && (
            <>
                <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
                    <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">Resume: Tailored Summary</h3>
                    <textarea
                      value={editedContent.summary}
                      onChange={(e) => handleChange('summary', e.target.value)}
                      className="w-full h-32 p-4 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 transition-shadow duration-200"
                    />
                </div>

                <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
                    <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">Resume: Tailored Experience (HTML)</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Edit the content within the HTML. Be careful not to change the tags or class names.</p>
                    <textarea
                      value={editedContent.experience}
                      onChange={(e) => handleChange('experience', e.target.value)}
                      className="w-full h-64 p-4 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 transition-shadow duration-200 font-mono text-sm"
                    />
                </div>
                
                <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
                    <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">Resume: Tailored Skills (HTML)</h3>
                     <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Edit the content within the HTML. Be careful not to change the tags or class names.</p>
                    <textarea
                      value={editedContent.skills}
                      onChange={(e) => handleChange('skills', e.target.value)}
                      className="w-full h-48 p-4 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 transition-shadow duration-200 font-mono text-sm"
                    />
                </div>
            </>
        )}

        <div className="flex flex-col sm:flex-row justify-center items-center pt-4 space-y-4 sm:space-y-0 sm:space-x-6">
            <button
              onClick={onEditInputs}
              className="flex items-center justify-center space-x-2 px-6 py-3 bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200 font-semibold rounded-lg shadow-md hover:bg-gray-200 dark:hover:bg-gray-600 transform hover:scale-105 transition-all duration-300"
            >
              <PencilIcon className="w-5 h-5" />
              <span>Back to Inputs</span>
            </button>
            <button
              onClick={handleSubmit}
              className="flex items-center justify-center space-x-2 px-8 py-4 bg-blue-600 text-white font-bold rounded-lg shadow-lg hover:bg-blue-700 transform hover:scale-105 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-blue-300"
            >
              <SparklesIcon className="w-6 h-6" />
              <span>Create Final Resume</span>
            </button>
        </div>
    </div>
  );
};
