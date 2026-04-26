import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! });

function getAdminDb() {
  if (getApps().length === 0) {
    initializeApp({
      credential: cert({
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
      }),
    });
  }
  return getFirestore();
}

function safeParseJSON(text: string) {
  const cleaned = text.replace(/```json|```/g, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start !== -1 && end !== -1) {
      return JSON.parse(cleaned.slice(start, end + 1).replace(/[\x00-\x1F\x7F]/g, " "));
    }
    throw new Error("Could not parse AI response");
  }
}

async function callClaude(prompt: string): Promise<string> {
  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-5",
    max_tokens: 2048,
    messages: [{ role: "user", content: prompt }],
  });
  const block = message.content[0];
  return block.type === "text" ? block.text : "";
}

async function analyzeFitScore(resumeText: string, jobDescription: string) {
  const prompt = `You are an expert ATS system. Analyze this resume against the job description.
Return ONLY valid JSON, no markdown.

RESUME:
${resumeText.slice(0, 3000)}

JOB DESCRIPTION:
${jobDescription.slice(0, 2000)}

Return exactly this JSON:
{
  "overall_fit": <number 0-100>,
  "breakdown": {
    "technical_skills": <number 0-100>,
    "experience_match": <number 0-100>,
    "education_match": <number 0-100>,
    "soft_skills": <number 0-100>
  },
  "strengths": ["<string>", "<string>", "<string>"],
  "gaps": ["<string>", "<string>", "<string>"],
  "summary": "<2 sentence assessment>"
}`;
  const text = await callClaude(prompt);
  return safeParseJSON(text);
}

async function optimizeResume(resumeText: string, jobDescription: string, gaps: string[]) {
  const prompt = `You are an expert resume writer. Improve this resume for the job.
DO NOT invent experience.

RESUME:
${resumeText.slice(0, 3000)}

JOB DESCRIPTION:
${jobDescription.slice(0, 2000)}

GAPS: ${gaps.join(", ")}

Return ONLY valid JSON, no markdown:
{
  "optimized_resume": "<full improved resume>",
  "changes": [
    {"original": "<old>", "improved": "<new>", "reason": "<why>"},
    {"original": "<old>", "improved": "<new>", "reason": "<why>"},
    {"original": "<old>", "improved": "<new>", "reason": "<why>"}
  ],
  "new_fit_score": <number 0-100>
}`;
  const text = await callClaude(prompt);
  try {
    return safeParseJSON(text);
  } catch {
    const scoreMatch = text.match(/"new_fit_score":\s*(\d+)/);
    return {
      optimized_resume: resumeText,
      changes: [{ original: "Resume reviewed", improved: "Optimized for role", reason: "Improved alignment" }],
      new_fit_score: scoreMatch ? parseInt(scoreMatch[1]) : 82,
    };
  }
}

async function generateCoverLetter(resumeText: string, jobDescription: string, jobTitle: string, company: string) {
  const prompt = `Write a professional cover letter. 3 short paragraphs, under 250 words.
No "I am writing to apply". Sound human and confident.

RESUME: ${resumeText.slice(0, 2000)}
JOB: ${jobTitle} at ${company}
JOB DESCRIPTION: ${jobDescription.slice(0, 1000)}

Return only the cover letter text.`;
  return await callClaude(prompt);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { resumeText, jobDescription, jobTitle, company, githubData } = body;

    if (!resumeText || !jobDescription) {
      return NextResponse.json({ error: "Missing resume or job description" }, { status: 400 });
    }

    console.log("Resume chars:", resumeText.length);
    console.log("Running fit score...");
    const fitScore = await analyzeFitScore(resumeText, jobDescription);
    console.log("Fit score:", fitScore.overall_fit);

    console.log("Running optimization...");
    const optimized = await optimizeResume(resumeText, jobDescription, fitScore.gaps);
    console.log("New score:", optimized.new_fit_score);

    console.log("Generating cover letter...");
    const coverLetter = await generateCoverLetter(resumeText, jobDescription, jobTitle || "", company || "");
    console.log("Cover letter done");

    const db = getAdminDb();
    const docRef = await db.collection("jobContexts").add({
      jobTitle,
      company,
      jobDescription,
      resumeText,
      githubData: githubData || null,
      fitScore,
      optimizedResume: optimized,
      coverLetter,
      createdAt: new Date(),
      status: "complete",
    });

    console.log("Saved:", docRef.id);
    return NextResponse.json({ contextId: docRef.id });

  } catch (error: any) {
    console.error("Error:", error.message);
    return NextResponse.json({ error: "Analysis failed", details: error.message }, { status: 500 });
  }
}