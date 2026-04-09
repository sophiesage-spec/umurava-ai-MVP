console.log("🚀 Script is starting...");

// 1. Import necessary tools
import { GoogleGenerativeAI } from "@google/generative-ai";
import 'dotenv/config';
import fs from 'fs'; // This is the "File System" tool to read your JSON/Text files

// 2. Initialize the Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function screenApplicants() {
    try {
        // 3. READ your local files (Applicants and Job Description)
        const applicantsData = fs.readFileSync('./applicants.json', 'utf8');
        const jobDesc = fs.readFileSync('./job_description.txt', 'utf8');

        // 4. Set up the "Recruiter Brain"
        const model = genAI.getGenerativeModel({ 
            model: "gemini-2.5-flash-lite",
            // This setting forces the output to be JSON
            generationConfig: { responseMimeType: "application/json" } 
        });

        // 5. The "Recruiter Contract" (Your Prompt)
        const prompt = `
            You are a Senior Technical Recruiter.
            
            TASK:
            Analyze the following applicants against the Job Description.
            
            JOB DESCRIPTION:
            ${jobDesc}
            
            APPLICANTS:
            ${applicantsData}
            
            OUTPUT INSTRUCTIONS:
            Return a JSON object with a key "shortlist" containing an array of candidates.
            Each candidate must have: "name", "score" (0-100), and "reasoning" (with "strengths", "gaps", and "relevance").
            Rank them from highest score to lowest.
        `;

        console.log("⏳ The AI Recruiter is screening applicants...");

        // 6. Send to Gemini and AWAIT the answer
        const result = await model.generateContent(prompt);
        const responseText = result.response.text();

        // 7. PARSE the string back into a JavaScript Object
        const shortlist = JSON.parse(responseText);

        // 8. OUTPUT the result
        console.log("✅ Screening Complete! Here is your shortlist:");
        console.dir(shortlist, { depth: null });

        // Optional: Save the result to a file for the Frontend guy
        fs.writeFileSync('./shortlist_output.json', JSON.stringify(shortlist, null, 2));
        
    } catch (error) {
        console.error("❌ Error in screening process:", error);
    }
}

// Start the process
screenApplicants();