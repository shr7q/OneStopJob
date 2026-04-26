import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! });

export async function POST(req: NextRequest) {
  try {
    const { question, resumeText, jobDescription, jobTitle, company, githubData } = await req.json();
    if (!question?.trim()) return NextResponse.json({ error: "No question provided" }, { status: 400 });

    const githubSummary = githubData?.summary || "";
    console.log("Answering:", question);

    const prompt = `Answer this job application question in 50-100 words.

RESUME: ${resumeText?.slice(0, 2000) || ""}
${githubSummary ? `GITHUB: ${githubSummary}` : ""}
JOB: ${jobTitle} at ${company}
JOB DESCRIPTION: ${jobDescription?.slice(0, 500) || ""}

QUESTION: "${question}"

Rules:
- 50-100 words only
- Use specific examples from resume or GitHub
- Sound human, not templated
- No "I am passionate about"
- Don't start with "I"

Write ONLY the answer.`;

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-5",
      max_tokens: 300,
      messages: [{ role: "user", content: prompt }],
    });

    const answer = message.content[0].type === "text" ? message.content[0].text.trim() : "";
    console.log("Answer words:", answer.split(" ").length);
    return NextResponse.json({ question, answer });

  } catch (error: any) {
    console.error("QA error:", error.message);
    return NextResponse.json({ error: "Failed to generate answer", details: error.message }, { status: 500 });
  }
}