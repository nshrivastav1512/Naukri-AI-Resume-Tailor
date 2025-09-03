
import React from 'react';
import { BriefcaseIcon } from './icons/BriefcaseIcon';

export const Header: React.FC = () => {
  return (
    <header className="bg-white dark:bg-gray-800 shadow-md">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex items-center space-x-3">
            <BriefcaseIcon className="h-8 w-8 text-blue-600 dark:text-blue-400" />
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
              Naukri AI Resume Tailor
            </h1>
          </div>
        </div>
      </div>
    </header>
  );
};