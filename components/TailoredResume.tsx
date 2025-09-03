import React, { useState, useRef, useEffect } from 'react';
import { ClipboardIcon } from './icons/ClipboardIcon';
import { RefreshIcon } from './icons/RefreshIcon';
import { DocumentArrowDownIcon } from './icons/DocumentArrowDownIcon';
import { ArrowLeftIcon } from './icons/ArrowLeftIcon';
import { PencilSquareIcon } from './icons/PencilSquareIcon';

// Declare html2pdf to avoid TypeScript errors, as it's loaded from a script tag
declare const html2pdf: any;

interface TailoredResumeProps {
  htmlContent: string;
  onStartOver: () => void;
  onBackToReview: () => void;
}

const copyToClipboard = (text: string, type: 'HTML' | 'Text') => {
    navigator.clipboard.writeText(text).then(() => {
        alert(`Copied ${type} to clipboard!`);
    }, (err) => {
        console.error('Could not copy text: ', err);
        alert('Failed to copy.');
    });
};

export const TailoredResume: React.FC<TailoredResumeProps> = ({ htmlContent, onStartOver, onBackToReview }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [currentHtml, setCurrentHtml] = useState(htmlContent);
  const resumeDisplayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Sync state if the initial prop changes (e.g., user goes back and regenerates)
    setCurrentHtml(htmlContent);
  }, [htmlContent]);

  const handleToggleEdit = () => {
    if (isEditing && resumeDisplayRef.current) {
      // Saving the changes from the contentEditable div
      setCurrentHtml(resumeDisplayRef.current.innerHTML);
    }
    setIsEditing(!isEditing);
  };
  
  const handleDownloadPdf = () => {
    const element = document.getElementById('resume-content-wrapper');
    if (element) {
        if (isEditing) {
            alert("Please save your changes before downloading the PDF.");
            return;
        }
        
        // Temporarily apply a fixed width for consistent PDF rendering
        const originalStyleWidth = element.style.width;
        element.style.width = '8.5in';

        const opt = {
            margin:       [0.4, 0.4, 0.4, 0.4], // in inches
            filename:     'AI_Tailored_Resume.pdf',
            image:        { type: 'jpeg', quality: 1.0 },
            html2canvas:  { scale: 4, dpi: 300, letterRendering: true, useCORS: true },
            jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' },
            pagebreak:    { mode: 'avoid-all' }
        };

        html2pdf().set(opt).from(element).save().then(() => {
            // Restore original style
            element.style.width = originalStyleWidth;
        });
    } else {
        alert("Could not find resume content to download.");
    }
  };


  const copyHtml = () => {
    if (isEditing) {
        alert("Please save your changes before copying the HTML.");
        return;
    }
    copyToClipboard(currentHtml, 'HTML');
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto animate-fade-in">
        <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-800 dark:text-white">Your AI-Tailored Resume is Ready!</h2>
            <p className="mt-2 text-gray-600 dark:text-gray-300">Review the resume below. You can make live edits, download it as a PDF, or copy the HTML.</p>
        </div>
      
        <div 
            id="resume-content-wrapper" 
            ref={resumeDisplayRef}
            contentEditable={isEditing}
            suppressContentEditableWarning={true}
            className={`mx-auto resume-preview transition-all duration-300 ${isEditing ? 'ring-2 ring-blue-500 ring-offset-2 ring-offset-gray-100 dark:ring-offset-gray-800 rounded-md p-2' : 'p-0'}`}
            dangerouslySetInnerHTML={{ __html: currentHtml }}
        />
        
        <div className="flex flex-wrap justify-center items-center pt-4 gap-4">
             <button
                onClick={onStartOver}
                className="flex items-center justify-center space-x-2 px-6 py-3 bg-gray-600 text-white font-semibold rounded-lg shadow-md hover:bg-gray-700 transform hover:scale-105 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-gray-300 order-last sm:order-first"
            >
                <RefreshIcon className="w-5 h-5" />
                <span>Start Over</span>
            </button>
             <button
                onClick={onBackToReview}
                className="flex items-center justify-center space-x-2 px-6 py-3 bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200 font-semibold rounded-lg shadow-md hover:bg-gray-200 dark:hover:bg-gray-600 transform hover:scale-105 transition-all duration-300"
            >
              <ArrowLeftIcon className="w-5 h-5" />
              <span>Back to Edit Text</span>
            </button>
            <button
                onClick={handleToggleEdit}
                className={`flex items-center justify-center space-x-2 px-6 py-3 font-semibold rounded-lg shadow-md transform hover:scale-105 transition-all duration-300 focus:outline-none focus:ring-4 ${isEditing ? 'bg-green-600 text-white hover:bg-green-700 focus:ring-green-300' : 'bg-yellow-400 text-yellow-900 hover:bg-yellow-500 focus:ring-yellow-300'}`}
            >
                <PencilSquareIcon className="w-5 h-5" />
                <span>{isEditing ? 'Save Changes' : 'Live Edit Resume'}</span>
            </button>
            <button
                onClick={copyHtml}
                className="flex items-center justify-center space-x-2 px-6 py-3 bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200 font-semibold rounded-lg shadow-md hover:bg-blue-200 dark:hover:bg-blue-800 transform hover:scale-105 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-blue-300"
            >
                <ClipboardIcon className="w-5 h-5" />
                <span>Copy HTML</span>
            </button>
            <button
                onClick={handleDownloadPdf}
                className="flex items-center justify-center space-x-2 px-8 py-4 bg-green-600 text-white font-bold rounded-lg shadow-lg hover:bg-green-700 transform hover:scale-105 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-green-300"
            >
                <DocumentArrowDownIcon className="w-6 h-6" />
                <span>Download as PDF</span>
            </button>
        </div>
    </div>
  );
};
