import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! });

async function findEmailsWithHunter(company: string) {
  const apiKey = process.env.HUNTER_API_KEY!;
  const res = await fetch(`https://api.hunter.io/v2/domain-search?company=${encodeURIComponent(company)}&api_key=${apiKey}&limit=10`);
  const data = await res.json();

  if (!data.data || !data.data.emails?.length) return { domain: null, contacts: [] };

  const domain = data.data.domain;
  const top3 = data.data.emails
    .sort((a: any, b: any) => (b.confidence || 0) - (a.confidence || 0))
    .slice(0, 3)
    .map((e: any) => ({
      name: `${e.first_name || ""} ${e.last_name || ""}`.trim(),
      email: e.value,
      title: e.position || "Team member",
      confidence: e.confidence,
    }));

  return { domain, contacts: top3 };
}

async function generateOutreachEmails(contact: any, resumeText: string, jobTitle: string, company: string) {
  const prompt = `Write 2 short professional outreach emails for a job candidate.

CANDIDATE: ${resumeText.slice(0, 1000)}
ROLE: ${jobTitle} at ${company}
CONTACT: ${contact.name || "Hiring Manager"} — ${contact.title}

Return ONLY valid JSON:
{
  "cold_email": { "subject": "<subject>", "body": "<max 100 words>" },
  "followup_email": { "subject": "<subject>", "body": "<max 75 words>" }
}`;

  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-5",
    max_tokens: 1024,
    messages: [{ role: "user", content: prompt }],
  });

  const text = message.content[0].type === "text" ? message.content[0].text : "";
  try {
    return JSON.parse(text.replace(/```json|```/g, "").trim());
  } catch {
    return {
      cold_email: { subject: `${jobTitle} — quick intro`, body: `Hi ${contact.name || "there"},\n\nI applied for the ${jobTitle} role at ${company} and wanted to reach out directly. My background aligns well with what you're looking for.\n\nWould love to connect.\n\nBest,\n[Your name]` },
      followup_email: { subject: `Following up — ${jobTitle}`, body: `Hi ${contact.name || "there"},\n\nFollowing up on my previous message about the ${jobTitle} role. Still very interested!\n\nBest,\n[Your name]` },
    };
  }
}

export async function POST(req: NextRequest) {
  try {
    const { company, jobTitle, resumeText } = await req.json();
    if (!company || !jobTitle) return NextResponse.json({ error: "Company and job title required" }, { status: 400 });

    console.log("Finding emails for:", company);
    const { domain, contacts } = await findEmailsWithHunter(company);

    if (contacts.length === 0) return NextResponse.json({ domain: null, contacts: [] });

    console.log(`Found ${contacts.length} contacts at ${domain}`);
    const contactsWithEmails = await Promise.all(
      contacts.map(async (contact: any) => {
        const emails = await generateOutreachEmails(contact, resumeText || "", jobTitle, company);
        return { ...contact, emails };
      })
    );

    return NextResponse.json({ domain, contacts: contactsWithEmails });
  } catch (error: any) {
    console.error("Outreach error:", error.message);
    return NextResponse.json({ error: "Failed to find contacts", details: error.message }, { status: 500 });
  }
}