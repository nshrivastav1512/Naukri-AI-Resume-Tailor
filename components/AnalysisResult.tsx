import React from 'react';
import type { Analysis } from '../types';
import { PencilIcon } from './icons/PencilIcon';
import { MagicWandIcon } from './icons/MagicWandIcon';
import { CheckCircleIcon } from './icons/CheckCircleIcon';
import { ExclamationTriangleIcon } from './icons/ExclamationTriangleIcon';
import { LightBulbIcon } from './icons/LightBulbIcon';

interface AnalysisResultProps {
  analysis: Analysis;
  onProceed: () => void;
  onEditInputs: () => void;
}

const ScoreGauge: React.FC<{ score: number }> = ({ score }) => {
    const percentage = Math.min(Math.max(score, 0), 100);
    const circumference = 2 * Math.PI * 45;
    const offset = circumference - (percentage / 100) * circumference;
    
    let colorClass = 'text-red-500';
    if (percentage >= 75) {
        colorClass = 'text-green-500';
    } else if (percentage >= 50) {
        colorClass = 'text-yellow-500';
    }

    return (
        <div className="relative w-48 h-48">
            <svg className="w-full h-full" viewBox="0 0 100 100">
                <circle
                    className="text-gray-200 dark:text-gray-700"
                    strokeWidth="10"
                    stroke="currentColor"
                    fill="transparent"
                    r="45"
                    cx="50"
                    cy="50"
                />
                <circle
                    className={colorClass}
                    strokeWidth="10"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="transparent"
                    r="45"
                    cx="50"
                    cy="50"
                    style={{ transition: 'stroke-dashoffset 0.5s ease-in-out' }}
                    transform="rotate(-90 50 50)"
                />
            </svg>
            <div className={`absolute inset-0 flex flex-col items-center justify-center font-bold ${colorClass}`}>
                <span className="text-5xl">{Math.round(percentage)}</span>
                <span className="text-sm text-gray-600 dark:text-gray-300 mt-1">Match Score</span>
            </div>
        </div>
    );
};


export const AnalysisResult: React.FC<AnalysisResultProps> = ({ analysis, onProceed, onEditInputs }) => {
  return (
    <div className="space-y-8 max-w-6xl mx-auto animate-fade-in">
        <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 flex flex-col items-center">
            <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">AI Analysis Complete</h2>
            <ScoreGauge score={analysis.totalMatchScore} />
            <p className="text-center mt-6 text-gray-600 dark:text-gray-300 max-w-2xl">
                This score represents how well your current resume aligns with the job description. A higher score indicates a better match.
            </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg border border-green-200 dark:border-green-700">
                <h3 className="text-lg font-semibold mb-4 flex items-center text-green-700 dark:text-green-300">
                    <CheckCircleIcon className="w-6 h-6 mr-2" />
                    Strengths
                </h3>
                <ul className="space-y-2 list-disc list-inside text-gray-700 dark:text-gray-300">
                    {(analysis.strengths || []).map((item, index) => <li key={index}>{item}</li>)}
                </ul>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg border border-yellow-200 dark:border-yellow-700">
                <h3 className="text-lg font-semibold mb-4 flex items-center text-yellow-700 dark:text-yellow-300">
                    <ExclamationTriangleIcon className="w-6 h-6 mr-2" />
                    Areas for Improvement
                </h3>
                <ul className="space-y-2 list-disc list-inside text-gray-700 dark:text-gray-300">
                    {(analysis.improvements || []).map((item, index) => <li key={index}>{item}</li>)}
                </ul>
            </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg border border-blue-200 dark:border-blue-700">
            <h3 className="text-lg font-semibold mb-4 flex items-center text-blue-700 dark:text-blue-300">
                <LightBulbIcon className="w-6 h-6 mr-2" />
                Actionable Recommendations
            </h3>
            <ul className="space-y-2 list-disc list-inside text-gray-700 dark:text-gray-300">
                {(analysis.recommendations || []).map((item, index) => <li key={index}>{item}</li>)}
            </ul>
        </div>
        
        <div className="flex flex-col sm:flex-row justify-center items-center pt-4 space-y-4 sm:space-y-0 sm:space-x-6">
            <button
              onClick={onEditInputs}
              className="flex items-center justify-center space-x-2 px-6 py-3 bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200 font-semibold rounded-lg shadow-md hover:bg-gray-200 dark:hover:bg-gray-600 transform hover:scale-105 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-gray-300"
            >
              <PencilIcon className="w-5 h-5" />
              <span>Edit Inputs</span>
            </button>
            <button
              onClick={onProceed}
              className="flex items-center justify-center space-x-2 px-8 py-4 bg-green-600 text-white font-bold rounded-lg shadow-lg hover:bg-green-700 transform hover:scale-105 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-green-300"
            >
              <MagicWandIcon className="w-6 h-6" />
              <span>Proceed</span>
            </button>
        </div>
    </div>
  );
};