import React, { useState, useCallback, useEffect } from 'react';
import { Header } from './components/Header';
import { InputForm } from './components/InputForm';
import { AnalysisResult } from './components/AnalysisResult';
import { ReviewAndEdit } from './components/ReviewAndEdit';
import { TailoredResume } from './components/TailoredResume';
import { Loader } from './components/Loader';
import { analyzeJobAndResume, generateTailoredText } from './services/geminiService';
import type { Analysis, TailoredContent, GenerationConfig } from './types';
import { AppPhase } from './types';
import { RobotIcon } from './components/icons/RobotIcon';

const initialResumeHtml = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Nikhil Shrivastav - Data Analyst Resume (Version 2)</title>
    <style>
        body {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            line-height: 1.3;
            color: #333;
            background-color: #f8f9fa;
            margin: 0;
            padding: 10px;
            font-size: 13px;
        }
        .container {
            max-width: 850px;
            margin: 5px auto;
            background-color: #fff;
            padding: 15px 25px;
            border-radius: 6px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        h1, h2, h3, h4 {
            margin: 0;
            padding: 0;
        }
        .header {
            text-align: center;
            margin-bottom: 10px;
        }
        .header h1 {
            font-size: 2.3em;
            font-weight: bold;
            color: #1d3557; /* New Color: Deep Navy */
        }
        .header h2 {
            font-size: 1.4em;
            font-weight: normal;
            color: #0077B6; /* New Color: Attractive Blue */
            margin-top: 2px;
        }
        .header .contact-info {
            margin-top: 6px;
            color: #555;
            font-size: 1em;
        }
        .header .contact-info a {
            color: inherit;
            text-decoration: none;
        }
        .header .contact-info a:hover {
            text-decoration: underline;
        }
        .section-title {
            color: #0077B6; /* New Color: Attractive Blue */
            font-size: 1.5em;
            font-weight: bold;
            padding-bottom: 3px;
            border-bottom: 2px solid #0077B6; /* New Color: Attractive Blue */
            margin-top: 10px;
            margin-bottom: 8px;
        }
        .summary p {
            font-size: 1.0em;
            margin: 0;
            text-align: justify;
        }
        /* START: Skills List Formatting */
        .skills-list {
            list-style: none;
            padding: 0;
        }
        .skills-list li {
            display: grid;
            grid-template-columns: 190px auto; /* Column 1 for heading, Column 2 for skills */
            margin-bottom: 5px;
            font-size: 1em;
            text-align: left;
        }
        .skills-list strong {
            font-weight: bold;
            color: #1d3557; /* New Color: Deep Navy */
        }
        /* END: Skills List Formatting */
        .experience-item, .education-item {
            margin-bottom: 10px;
        }
        .item-header {
            display: flex;
            justify-content: space-between;
            align-items: baseline;
            margin-bottom: 2px;
        }
        .item-header h3 {
            font-size: 1.05em;
            font-weight: bold;
            color: #1d3557; /* New Color: Deep Navy */
        }
        .item-header .date-location {
            font-size: 1em;
            font-weight: bold;
            color: #555;
            flex-shrink: 0;
            text-align: right;
        }
        .item-subheader {
            font-size: 1em;
            font-weight: bold;
            color: #457b9d; /* New Color: Softer Blue-Gray */
            margin-bottom: 5px;
        }
        ul {
            padding-left: 18px;
            margin: 0;
        }
        ul li {
            margin-bottom: 5px;
            font-size: 1em;
            text-align: justify;
        }
    </style>
</head>
<body>
    <div class="container">
        <header class="header">
            <h1>Nikhil Shrivastav</h1>
            <h2><b>Data Analyst</b></h2>
            <div class="contact-info">
                India | +91 9067557516 | nshrivastav0905@gmail.com | <a href="https://www.linkedin.com/in/nshrivastav1512/" target="_blank">LinkedIn</a> | <a href="https://github.com/nshrivastav1512" target="_blank">GitHub</a>
            </div>
        </header>
        <section class="summary">
            <h2 class="section-title">Summary</h2>
            <p>A results-driven data analyst with over 2 years of experience combining software engineering and analytics. I use Python and SQL to construct end-to-end data solutions. My expertise spans from automated data scraping using Selenium and reliable ETL pipelines to advanced AI integration through prompt engineering, creating impactful Power BI dashboards. Through my efforts, I have directly improved report performance by 10%, upheld data integrity, identified 100+ at-risk learners 8 weeks early, increased job application response rates by 30%, and increased customer satisfaction by 150+.</p>
        </section>
        <section class="skills">
            <h2 class="section-title">Skills</h2>
            <ul class="skills-list">
                <li><strong>BI & Data Visualization:</strong> Power BI (DAX, Power Query, Power Pivot), Tableau, Excel (Advanced), SSRS, SSIS</li>
                <li><strong>Data Analysis & Modeling:</strong> Statistical Analysis, Modeling, Storytelling, KPI's, A/B Testing, Exploratory Data Analysis (EDA)</li>
                <li><strong>Programming & Databases:</strong> SQL (PL/SQL, T-SQL), Python (Pandas, NumPy, Seaborn, BeautifulSoup), Java, SQL Server, MySQL</li>
                <li><strong>Data Engineering:</strong> Web Scraping (Selenium), ETL Processes, Data Design, Generative AI, Prompt Engineering, Data Cleaning</li>
                <li><strong>Tools & Technologies:</strong> Version Control (Git, GitHub), VS Code, Jupyter, Project Management (Agile/Scrum, Jira)</li>
                <li><strong>Professional Skills:</strong> Problem-Solving, Critical Thinking, Requirement Analysis, Mentoring, Root Cause Analysis</li>
            </ul>
        </section>
        <section class="experience">
            <h2 class="section-title">Experience</h2>
            <div class="experience-item">
                <div class="item-header">
                    <h3>Data Analytics Intern</h3>
                    <div class="date-location">Nagpur | October 2024 - June 2025</div>
                </div>
                <div class="item-subheader">Brillect Tech Solutions Pvt. Ltd</div>
                <ul>
                    <li>Engineered an end-to-end Job application pipeline that scrapes 40+ jobs/min from multiple platforms using Selenium into a SQL Server database. This system uses a fine-tuned Gemini model to tailor resumes, resulting in a 30% increase in response rates, boosting resume-to-job match scores by over 40%, and a 50% reduction in application time.</li>
                    <li>Developed Student Success Intelligence Platform in Power BI, powered by an automated SQL Server, ETL pipeline (processing 100k+ records, 9 tables, 35+ attributes) and with advance DAX. The solution immediately provided coordinators with actionable insights, saving coordinators 50+ hours/month, identifying 100+ at-risk students 8 weeks early, and boosting success rates by 25%.</li>
                </ul>
            </div>
            <div class="experience-item">
                <div class="item-header">
                    <h3>Software Engineer</h3>
                    <div class="date-location">Pune | July 2023 - August 2024</div>
                </div>
                <div class="item-subheader">Yardi Software Pvt Ltd</div>
                <ul>
                    <li>Developed and optimized 100+ custom reports (SSRS, YSR, Power BI) for clients, resolved 10+ critical bugs in the Voyager project, and provided data fixes for over 7 million records, ensuring 100% data integrity and improving system stability.</li>
                    <li>Handled support for 150+ clients and processed 500+ requests, collaborating with onshore/offshore teams to resolve issues, resulting in a 10% improvement in delivery and client satisfaction.</li>
                    <li>Engineered complex SQL queries, stored procedures, triggers, and user-defined functions, improving query performance by 5% and performed data preprocessing. Mentored team members and gained expertise in Power BI & Excel.</li>
                </ul>
            </div>
            <div class="experience-item">
                <div class="item-header">
                    <h3>Software Engineer Intern</h3>
                    <div class="date-location">Pune | January 2023 - July 2023</div>
                </div>
                <div class="item-subheader">Yardi Software Pvt Ltd</div>
                <ul>
                    <li>Created optimal technical solutions by improving existing SQL queries to enhance performance and streamline data retrieval.</li>
                    <li>Analyzed business reports to provide technical support and propose long-term solutions, while developing reusable components.</li>
                </ul>
            </div>
             <div class="experience-item">
                <div class="item-header">
                    <h3>Software Developer</h3>
                    <div class="date-location">Nagpur | June 2022 - January 2023</div>
                </div>
                <div class="item-subheader">TN Byte Pvt Ltd</div>
                <ul>
                    <li>Automated user engagement reporting by designing, testing, and refining SQL queries to consolidate data into a unified dashboard.</li>
                    <li>Optimized database performance by redesigning schemas, normalizing structures, and adding relationships.</li>
                </ul>
            </div>
        </section>
        <section class="education">
            <h2 class="section-title">Education</h2>
            <div class="education-item">
                <div class="item-header">
                    <h3>G H Raisoni Institute of Engineering & Technology</h3>
                    <div class="date-location">June 2020 - May 2023</div>
                </div>
                <div class="item-subheader">B.Tech, Computer Science and Engineering - 9.4 CGPA - Nagpur</div>
            </div>
            <div class="education-item" style="margin-bottom: 0;">
                <div class="item-header">
                    <h3>Anjuman Polytechnic</h3>
                    <div class="date-location">June 2017 - May 2020</div>
                </div>
                <div class="item-subheader">Diploma, Computer Science - 9.4 CGPA - Nagpur</div>
            </div>
        </section>
    </div>
</body>
</html>`;


const App: React.FC = () => {
  const [phase, setPhase] = useState<AppPhase>(AppPhase.INPUT);
  const [resumeHtml, setResumeHtml] = useState<string>(initialResumeHtml);
  const [jobDescriptionText, setJobDescriptionText] = useState<string>('');
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [tailoredTextContent, setTailoredTextContent] = useState<TailoredContent | null>(null);
  const [finalResumeHtml, setFinalResumeHtml] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [generationConfig, setGenerationConfig] = useState<GenerationConfig>(() => {
    try {
        const savedConfig = localStorage.getItem('generationConfig');
        return savedConfig ? JSON.parse(savedConfig) : {
            generateCoverLetter: true,
            generateEmail: false,
            showSuggestions: true,
            recipientEmail: '',
            emailDescription: '',
        };
    } catch (error) {
        return {
            generateCoverLetter: true,
            generateEmail: false,
            showSuggestions: true,
            recipientEmail: '',
            emailDescription: '',
        };
    }
  });

  useEffect(() => {
    try {
        localStorage.setItem('generationConfig', JSON.stringify(generationConfig));
    } catch (error) {
        console.error("Could not save generation config to localStorage:", error);
    }
  }, [generationConfig]);

  const cleanupState = (keepInputs = false) => {
    setAnalysis(null);
    setTailoredTextContent(null);
    setFinalResumeHtml(null);
    setError(null);
    if (!keepInputs) {
        // Optionally clear inputs, but default is to keep them
    }
  };

  const handleAnalyze = useCallback(async () => {
    if (!resumeHtml.trim() || !jobDescriptionText.trim()) {
      setError('Please provide both your resume and the job description.');
      return;
    }
    cleanupState();
    setIsLoading(true);
    try {
      const result = await analyzeJobAndResume(jobDescriptionText, resumeHtml);
      setAnalysis(result);
      setPhase(AppPhase.ANALYSIS);
    } catch (e) {
      console.error(e);
      setError('Failed to analyze the resume. Please check the console for details.');
      setPhase(AppPhase.INPUT);
    } finally {
      setIsLoading(false);
    }
  }, [resumeHtml, jobDescriptionText]);
  
  const handleProceedFromAnalysis = useCallback(async () => {
    if (!analysis || !resumeHtml) {
      setError('Analysis data is missing. Please analyze first.');
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const result = await generateTailoredText(jobDescriptionText, resumeHtml, analysis, generationConfig);
      setTailoredTextContent(result);
      
      const needsReview = generationConfig.generateCoverLetter || generationConfig.generateEmail || generationConfig.showSuggestions;
      if (needsReview) {
        setPhase(AppPhase.REVIEW);
      } else {
        // If no review is needed, create the final resume directly
        handleCreateFinalResume(result, true);
      }
    } catch (e) {
      console.error(e);
      setError('Failed to generate tailored content. Please check the console for details.');
    } finally {
      setIsLoading(false);
    }
  }, [analysis, resumeHtml, jobDescriptionText, generationConfig]);

  const handleCreateFinalResume = useCallback((content: TailoredContent, isDirect: boolean = false) => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(resumeHtml, 'text/html');

    // Update Job Title
    const jobTitleEl = doc.querySelector('.header h2 b');
    if (jobTitleEl && content.jobTitle) {
        jobTitleEl.innerHTML = content.jobTitle;
    }

    // Update Summary
    const summaryEl = doc.querySelector('section.summary p');
    if (summaryEl && content.summary) {
        summaryEl.innerHTML = content.summary.replace(/\n/g, '<br>');
    }

    // Update Skills (new structure)
    const skillsListEl = doc.querySelector('section.skills ul.skills-list');
    if (skillsListEl && content.skills) {
        skillsListEl.innerHTML = content.skills;
    }
    
    // Update Experience
    const experienceSectionEl = doc.querySelector('section.experience');
    if (experienceSectionEl && content.experience) {
        const itemsToRemove = Array.from(experienceSectionEl.querySelectorAll('.experience-item'));
        itemsToRemove.forEach(item => item.remove());
        
        const tempDiv = doc.createElement('div');
        tempDiv.innerHTML = content.experience;
        Array.from(tempDiv.children).forEach(child => {
            experienceSectionEl.appendChild(child);
        });
    }

    setFinalResumeHtml(doc.documentElement.outerHTML);
    if(isDirect) setTailoredTextContent(content); // Save content even if skipping review
    setPhase(AppPhase.TAILORING);
  }, [resumeHtml]);

  const handleReset = () => {
    setPhase(AppPhase.INPUT);
    cleanupState();
  };
  
  const handleEditInputs = () => {
    setPhase(AppPhase.INPUT);
    cleanupState(true);
  };
  
  const handleBackToReview = () => {
    setPhase(AppPhase.REVIEW);
  };

  const renderContent = () => {
    if (isLoading) {
      return <Loader />;
    }

    switch (phase) {
      case AppPhase.INPUT:
        return (
          <InputForm
            resumeHtml={resumeHtml}
            setResumeHtml={setResumeHtml}
            jobDescription={jobDescriptionText}
            setJobDescription={setJobDescriptionText}
            onAnalyze={handleAnalyze}
            generationConfig={generationConfig}
            setGenerationConfig={setGenerationConfig}
          />
        );
      case AppPhase.ANALYSIS:
        if (analysis) {
          return (
            <AnalysisResult
              analysis={analysis}
              onProceed={handleProceedFromAnalysis}
              onEditInputs={handleEditInputs}
            />
          );
        }
        return null;
       case AppPhase.REVIEW:
        if (tailoredTextContent) {
          return (
            <ReviewAndEdit
              content={tailoredTextContent}
              onCreateFinalResume={handleCreateFinalResume}
              onEditInputs={handleEditInputs}
              config={generationConfig}
            />
          );
        }
        return null;
      case AppPhase.TAILORING:
        if (finalResumeHtml) {
          return (
            <TailoredResume
              htmlContent={finalResumeHtml}
              onStartOver={handleReset}
              onBackToReview={handleBackToReview}
            />
          );
        }
        return null;
      default:
        return (
           <div className="text-center p-8">
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Welcome!</h2>
              <p className="text-gray-600 dark:text-gray-300 mt-2">Enter your resume and a job description to begin.</p>
           </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors duration-300">
      <Header />
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded-md shadow-md" role="alert">
            <p className="font-bold">Error</p>
            <p>{error}</p>
          </div>
        )}
        {renderContent()}
      </main>
      <footer className="text-center py-6 text-sm text-gray-500 dark:text-gray-400">
          <div className="flex items-center justify-center space-x-2">
            <RobotIcon className="w-5 h-5" />
            <span>Powered by Gemini API</span>
          </div>
          <p className="mt-1">Naukri AI Resume Tailor &copy; {new Date().getFullYear()}</p>
      </footer>
    </div>
  );
};

export default App;