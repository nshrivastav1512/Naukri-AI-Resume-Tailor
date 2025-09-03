import { GoogleGenAI, Type } from "@google/genai";
import type { Analysis, TailoredContent, GenerationConfig } from "../types";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const analysisSchema = {
  type: Type.OBJECT,
  properties: {
    totalMatchScore: { type: Type.NUMBER, description: "Overall score from 0 to 100." },
    scoreBreakdown: {
      type: Type.OBJECT,
      properties: {
        keywordMatch: { type: Type.NUMBER, description: "Score for keyword alignment from 0 to 100." },
        experienceRelevance: { type: Type.NUMBER, description: "Score for relevant experience from 0 to 100." },
        achievementsImpact: { type: Type.NUMBER, description: "Score for quantifiable achievements from 0 to 100." },
        skillsGap: { type: Type.NUMBER, description: "Score representing the skills gap from 0 to 100 (lower is better)." },
      },
    },
    strengths: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of key strengths from the resume." },
    improvements: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of areas for improvement." },
    recommendations: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Actionable recommendations for tailoring the resume." },
  },
};

const createTailoringSchema = (config: GenerationConfig) => {
    const properties: any = {
        jobTitle: { type: Type.STRING, description: "The specific job title identified from the job description (e.g., 'Business Analyst')." },
        summary: { type: Type.STRING, description: "A tailored professional summary in plain text. This will replace the existing summary." },
        experience: { type: Type.STRING, description: "The complete, tailored inner HTML for the 'experience' section. Recreate all <div class='experience-item'> blocks with updated, metric-driven bullet points that align with the job description. Maintain the original HTML structure and classes for each job entry. Ensure the returned HTML is well-formatted and indented." },
        skills: { type: Type.STRING, description: "The complete, tailored inner HTML for the 'skills-list' <ul> element. Recreate all the <li> elements, prioritizing skills mentioned in the job description. Maintain the '<strong>...</strong>' structure for titles. Ensure the returned HTML is well-formatted and indented." },
    };

    if (config.generateCoverLetter) {
        properties.coverLetter = { type: Type.STRING, description: "A concise, professional cover letter in plain text, tailored to the job. Should follow professional formatting with paragraphs." };
    }
    if (config.generateEmail) {
        properties.email = { type: Type.STRING, description: `A professional email to send with the resume. Address it to ${config.recipientEmail || 'the hiring manager'}. Keep it concise and impactful. Follow professional email formatting.` };
    }

    return {
        type: Type.OBJECT,
        properties
    };
};


export const analyzeJobAndResume = async (jobDescription: string, resumeHtml: string): Promise<Analysis> => {
  const prompt = `
    Act as a strict, expert hiring manager for the Indian tech market, specializing in roles on Naukri.com.
    Your analysis must be critical and realistic.
    Analyze the following resume (provided as HTML) against the provided job description.
    Extract the text content from the HTML for your analysis.
    Provide a detailed analysis in JSON format.

    **Job Description:**
    ---
    ${jobDescription}
    ---

    **Candidate's Resume (HTML):**
    ---
    ${resumeHtml}
    ---

    **Your Task & Strict Scoring Rubric:**
    1.  **totalMatchScore (0-100):** Calculate a score. Be critical. If "must-have" skills or minimum years of experience are missing, the score should NOT exceed 60. A perfect match on all criteria should be 90-95, not 100.
    2.  **scoreBreakdown (0-100 for each):**
        - **keywordMatch:** How well do keywords (technologies, tools) on the resume match the job description's ESSENTIAL requirements?
        - **experienceRelevance:** How closely does the candidate's work history (roles, responsibilities) match the job's core duties?
        - **achievementsImpact:** Does the resume show quantifiable, metric-driven results (e.g., "increased X by 20%", "reduced Y by 15 hours")? Generic statements get a low score.
        - **skillsGap:** How significant is the gap in REQUIRED skills? (0 = no gap, 100 = huge gap). This should be high if key technologies are missing.
    3.  **strengths:** List 2-3 of the most powerful, directly relevant strengths. Do not be generic.
    4.  **improvements:** List the 2-3 most critical weaknesses or gaps that would cause a recruiter to hesitate.
    5.  **recommendations:** Provide 3-4 highly specific, actionable recommendations a candidate MUST take to improve their chances.
    
    Return ONLY the JSON object that conforms to the provided schema.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: analysisSchema,
      },
    });
    
    const jsonString = response.text;
    return JSON.parse(jsonString) as Analysis;
  } catch (error) {
    console.error("Error in Gemini API call (analyzeJobAndResume):", error);
    throw new Error("The AI model failed to generate a valid analysis. This could be due to API restrictions or an issue with the prompt.");
  }
};

export const generateTailoredText = async (jobDescription: string, resumeHtml: string, analysis: Analysis, config: GenerationConfig): Promise<TailoredContent> => {
    
    const tailoringSchema = createTailoringSchema(config);
    let promptGenerationFields = `
        - **jobTitle**: The specific job title from the job description (e.g., "Business Analyst").
        - **summary**: A tailored professional summary as a single paragraph of plain text.
        - **experience**: The complete inner HTML for the 'experience' section. Recreate all '<div class="experience-item">...</div>' blocks with updated, metric-driven bullet points that align with the job description. Maintain the original HTML structure and classes.
        - **skills**: The complete inner HTML for the 'skills-list' <ul> element. Recreate all the '<li><strong>...</strong>...</li>' elements, prioritizing skills from the job description. Maintain the original HTML structure.
    `;

    if (config.generateCoverLetter) {
        promptGenerationFields += "\n- **coverLetter**: A concise and professional cover letter in plain text. Follow the example format strictly.";
    }
    if (config.generateEmail) {
        promptGenerationFields += `\n- **email**: A professional email to send with the resume. Address it to ${config.recipientEmail || 'the hiring manager'}. Follow the example format strictly. If an email description is provided, incorporate its main point. Email Description: "${config.emailDescription}"`;
    }

    const prompt = `
        Act as an expert resume writer and career coach. Your task is to generate tailored text for a candidate's documents based on a job description, their original resume, and a previous analysis.

        **Job Description:**
        ---
        ${jobDescription}
        ---

        **Original Resume (HTML):**
        ---
        ${resumeHtml}
        ---

        **Analysis & Recommendations to Implement:**
        ---
        ${analysis.recommendations.join(', ')}
        ---
        
        **High-Quality Example Formats (Follow these structures precisely):**

        *Cover Letter Example:*
        [Candidate's Name]
        [Phone Number] | [Email] | [LinkedIn Profile URL]

        [Date]

        [Hiring Manager Name or "Hiring Team"]
        [Company Name]
        [Company Address]

        Dear [Hiring Manager Name or "Hiring Team"],

        I am writing to express my enthusiastic interest in the [Job Title] position at [Company Name], which I discovered on Naukri.com. With my background in [Your Key Field] and direct experience in [Mention 1-2 Key Skills from JD], I am confident that I possess the skills and qualifications necessary to excel in this role.

        In my previous role at [Previous Company], I was responsible for [Briefly describe a key responsibility]. A notable achievement was when I [mention a key achievement with a metric, e.g., "improved report performance by 10%"], which aligns with the requirements for this position. I am particularly drawn to this opportunity at [Company Name] because [mention something specific about the company or role].

        My resume provides further detail on my accomplishments. I am eager to discuss how my analytical and problem-solving abilities can benefit your team. Thank you for your time and consideration.

        Sincerely,
        [Candidate's Name]

        *Email Example:*
        Subject: Application for the [Job Title] position - [Candidate's Name]

        Dear [Hiring Manager Name or "Hiring Team"],

        I am writing to apply for the [Job Title] position at [Company Name], as advertised on Naukri.com.

        With over [Number] years of experience in [Your Field], my skills in [Key Skill 1], [Key Skill 2], and [Key Skill 3] are a strong match for the requirements of this role. In my recent position, I successfully [mention one key achievement, e.g., "led a project that increased user satisfaction by 15%"].

        My tailored resume is attached for your review. I am confident that I can contribute significantly to your team and am eager to discuss my qualifications further.

        Thank you for your consideration.

        Best regards,

        [Candidate's Name]
        [Phone Number] | [Email] | [LinkedIn Profile URL]

        **Your Instructions:**
        1.  **First, identify the candidate's full name from the \`<h1>\` tag in the original resume.**
        2.  **Second, identify the precise job title from the job description (e.g., 'Business Analyst').**
        3.  **Third, generate a JSON object with the following fields:**
        ${promptGenerationFields}
        
        Return ONLY the JSON object conforming to the schema. Ensure all HTML content is well-formatted and indented. Do not add any extra text, explanations, or markdown formatting like \`\`\`json.
    `;
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: tailoringSchema,
            },
        });
        
        const jsonString = response.text;
        const parsedJson = JSON.parse(jsonString);

        // Sanity check to fix potential AI formatting issues
        if (parsedJson.coverLetter) {
            parsedJson.coverLetter = parsedJson.coverLetter.replace(/\\n/g, '\n');
        }
        if (parsedJson.email) {
            parsedJson.email = parsedJson.email.replace(/\\n/g, '\n');
        }
        
        return parsedJson as TailoredContent;
    } catch (error) {
        console.error("Error in Gemini API call (generateTailoredText):", error);
        throw new Error("The AI model failed to generate tailored content. This could be due to API restrictions or an issue with the prompt.");
    }
};