import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { githubUrl } = await req.json();
    const match = githubUrl.match(/github\.com\/([^\/]+)/);
    if (!match) return NextResponse.json({ error: "Invalid GitHub URL" }, { status: 400 });

    const username = match[1];
    console.log("Fetching GitHub for:", username);

    const profileRes = await fetch(`https://api.github.com/users/${username}`, { headers: { "Accept": "application/vnd.github.v3+json" } });
    const profile = await profileRes.json();
    if (profile.message === "Not Found") return NextResponse.json({ error: "User not found" }, { status: 404 });

    const reposRes = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=20`, { headers: { "Accept": "application/vnd.github.v3+json" } });
    const repos = await reposRes.json();

    const repoData = repos.filter((r: any) => !r.fork).slice(0, 10).map((r: any) => ({
      name: r.name,
      description: r.description || "",
      language: r.language || "",
      stars: r.stargazers_count,
      topics: r.topics || [],
    }));

    const languages = [...new Set(repoData.map((r: any) => r.language).filter(Boolean))];
    const topics = [...new Set(repoData.flatMap((r: any) => r.topics))].slice(0, 15);

    const summary = `GitHub: ${username}
Bio: ${profile.bio || "Not provided"}
Languages: ${languages.join(", ")}
Topics: ${topics.join(", ")}
Projects:
${repoData.map((r: any) => `- ${r.name}${r.language ? ` (${r.language})` : ""}${r.description ? `: ${r.description}` : ""}`).join("\n")}`.trim();

    return NextResponse.json({ username, summary, languages, topics, repoCount: repoData.length, repos: repoData });
  } catch (error: any) {
    console.error("GitHub error:", error.message);
    return NextResponse.json({ error: "Failed to fetch GitHub" }, { status: 500 });
  }
}