import React, { useRef } from 'react';
import { SparklesIcon } from './icons/SparklesIcon';
import { DocumentArrowUpIcon } from './icons/DocumentArrowUpIcon';
import type { GenerationConfig } from '../types';

// Declare pdfjsLib to avoid TypeScript errors, as it's loaded from a script tag
declare const pdfjsLib: any;

interface InputFormProps {
  resumeHtml: string;
  setResumeHtml: (value: string) => void;
  jobDescription: string;
  setJobDescription: (value: string) => void;
  onAnalyze: () => void;
  generationConfig: GenerationConfig;
  setGenerationConfig: (config: GenerationConfig) => void;
}

const getTextFromPdf = async (file: File): Promise<string> => {
  // Set workerSrc for pdf.js
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.5.136/pdf.worker.min.mjs`;

  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  let allText = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = (textContent.items || []).map((item: any) => item.str).join(' ');
    allText += pageText + '\n\n';
  }
  return allText;
};


export const InputForm: React.FC<InputFormProps> = ({
  resumeHtml,
  setResumeHtml,
  jobDescription,
  setJobDescription,
  onAnalyze,
  generationConfig,
  setGenerationConfig,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type === 'application/pdf') {
        alert("You've uploaded a PDF. We'll extract the text content, but the original formatting and template will not be preserved.");
        try {
            const text = await getTextFromPdf(file);
            // Wrap extracted plain text in basic HTML for processing
            const htmlWrapper = `<div>\n${text.split('\n').map(p => `<p>${p}</p>`).join('\n')}\n</div>`;
            setResumeHtml(htmlWrapper);
        } catch (error) {
            console.error("Failed to parse PDF:", error);
            alert("Could not extract text from the PDF. Please try pasting the content manually.");
        }
    } else {
        const reader = new FileReader();
        reader.onload = (e) => {
            setResumeHtml(e.target?.result as string);
        };
        reader.readAsText(file);
    }
    // Reset file input to allow uploading the same file again
    event.target.value = '';
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  // FIX: Updated handleConfigChange to correctly handle events from both Input and Textarea elements.
  const handleConfigChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const target = e.target;
    setGenerationConfig({
        ...generationConfig,
        [target.name]: target.type === 'checkbox' && 'checked' in target ? target.checked : target.value,
    });
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white">1. Your Resume</h2>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept=".html,.txt,.pdf"
          />
          <button
            onClick={handleUploadClick}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200 font-semibold rounded-lg shadow-sm hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors duration-200"
          >
            <DocumentArrowUpIcon className="w-5 h-5" />
            <span>Upload File</span>
          </button>
        </div>
        <p className="text-gray-600 dark:text-gray-300 mb-4">
          Paste your resume as HTML, or upload a .html, .txt, or .pdf file. For PDFs, only text content will be extracted.
        </p>
        <textarea
          value={resumeHtml}
          onChange={(e) => setResumeHtml(e.target.value)}
          placeholder="Paste your resume content (HTML is best) or upload a file..."
          className="w-full h-64 p-4 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow duration-200 text-sm font-mono"
        />
      </div>

      <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
        <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">2. Naukri Job Description</h2>
         <p className="text-gray-600 dark:text-gray-300 mb-4">
          Copy the entire job description from a Naukri.com listing and paste it below.
        </p>
        <textarea
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder="Paste the job description from Naukri.com here..."
          className="w-full h-64 p-4 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow duration-200 text-sm"
        />
      </div>

       <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">3. Generation Options</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
                Select what you'd like the AI to generate. If all are unchecked, the review step will be skipped.
            </p>
            <div className="space-y-4">
                <label className="flex items-center space-x-3 cursor-pointer">
                    <input type="checkbox" name="generateCoverLetter" checked={generationConfig.generateCoverLetter} onChange={handleConfigChange} className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"/>
                    <span className="text-gray-700 dark:text-gray-200">Generate Cover Letter</span>
                </label>
                <label className="flex items-center space-x-3 cursor-pointer">
                    <input type="checkbox" name="showSuggestions" checked={generationConfig.showSuggestions} onChange={handleConfigChange} className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"/>
                    <span className="text-gray-700 dark:text-gray-200">Show Tailored Resume Suggestions</span>
                </label>
                 <div className="space-y-4">
                    <label className="flex items-center space-x-3 cursor-pointer">
                        <input type="checkbox" name="generateEmail" checked={generationConfig.generateEmail} onChange={handleConfigChange} className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"/>
                        <span className="text-gray-700 dark:text-gray-200">Generate Professional Email</span>
                    </label>
                    {generationConfig.generateEmail && (
                        <div className="pl-8 space-y-3 animate-fade-in">
                            <input
                                type="email"
                                name="recipientEmail"
                                value={generationConfig.recipientEmail}
                                onChange={handleConfigChange}
                                placeholder="Recipient's Email (e.g., hiring.manager@company.com)"
                                className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700"
                            />
                            <textarea
                                name="emailDescription"
                                value={generationConfig.emailDescription}
                                onChange={handleConfigChange}
                                placeholder="Optional: Add a brief note or context for the email (e.g., 'Mention I was referred by John Doe')"
                                className="w-full h-20 p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700"
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
      
      <div className="flex justify-center pt-4">
        <button
          onClick={onAnalyze}
          disabled={!resumeHtml.trim() || !jobDescription.trim()}
          className="flex items-center justify-center space-x-2 px-8 py-4 bg-blue-600 text-white font-bold rounded-lg shadow-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transform hover:scale-105 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-blue-300"
        >
          <SparklesIcon className="w-6 h-6" />
          <span>Analyze & Score My Resume</span>
        </button>
      </div>
    </div>
  );
};