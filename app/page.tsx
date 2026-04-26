"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const [resumeText, setResumeText] = useState("");
  const [jobUrl, setJobUrl] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [showManualJD, setShowManualJD] = useState(false);
  const [isScraping, setIsScraping] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [githubData, setGithubData] = useState<any>(null);
  const [isFetchingGithub, setIsFetchingGithub] = useState(false);

  const handleScrapeUrl = async () => {
    if (!jobUrl.trim()) return;
    setIsScraping(true);
    try {
      const res = await fetch("/api/scrape", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: jobUrl }) });
      const data = await res.json();
      if (data.jobDescription) {
        setJobDescription(data.jobDescription);
        if (data.jobTitle) setJobTitle(data.jobTitle);
        if (data.company) setCompany(data.company);
        setShowManualJD(false);
      } else { setShowManualJD(true); }
    } catch (e) { setShowManualJD(true); }
    setIsScraping(false);
  };

  const handleFetchGithub = async () => {
    if (!githubUrl.trim()) return;
    setIsFetchingGithub(true);
    try {
      const res = await fetch("/api/github", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ githubUrl }) });
      const data = await res.json();
      if (data.repoCount) setGithubData(data);
    } catch (e) { console.error("GitHub fetch failed:", e); }
    setIsFetchingGithub(false);
  };

  const handleAnalyze = async () => {
    if (!resumeText.trim() || !jobDescription.trim()) return;
    setIsAnalyzing(true);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeText, jobDescription, jobTitle, company, githubData: githubData || null }),
      });
      if (!res.ok) {
        const data = await res.json();
        alert(data.error || "Analysis failed");
        setIsAnalyzing(false);
        return;
      }
      const data = await res.json();
      if (data.contextId) router.push(`/analyze/${data.contextId}`);
      else { alert(data.error || "Analysis failed"); setIsAnalyzing(false); }
    } catch (err: any) {
      alert("Network error: " + err.message);
      setIsAnalyzing(false);
    }
  };

  const isReady = resumeText.trim().length > 50 && jobDescription.trim().length > 50;

  return (
    <main className="min-h-screen bg-black text-white">
      <nav className="flex items-center justify-between px-8 py-5 border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center font-bold text-sm">O</div>
          <span className="font-semibold text-lg">OneStopJob</span>
        </div>
        <div className="text-white/40 text-sm">Powered by Claude AI</div>
      </nav>

      <div className="text-center px-6 pt-14 pb-10">
        <div className="inline-block bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-medium px-3 py-1 rounded-full mb-4">AI-powered job application assistant</div>
        <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-4">One stop shop for all your<br /><span className="text-blue-500">job applications</span></h1>
        <p className="text-white/40 text-lg max-w-xl mx-auto">Paste your resume and a job link. Get your fit score, optimized resume, cover letter, and more in seconds.</p>
      </div>

      <div className="max-w-4xl mx-auto px-6 pb-20">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8">

          <div className="mb-6">
            <label className="block text-sm font-medium text-white/70 mb-2">Job posting URL</label>
            <div className="flex gap-3">
              <input type="url" value={jobUrl} onChange={(e) => setJobUrl(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleScrapeUrl()} placeholder="https://linkedin.com/jobs/..." className="flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder-white/20 focus:outline-none focus:border-blue-500" />
              <button onClick={handleScrapeUrl} disabled={!jobUrl.trim() || isScraping} className="bg-blue-500 hover:bg-blue-600 disabled:bg-white/10 disabled:text-white/30 text-white px-5 py-3 rounded-lg text-sm font-medium transition-colors whitespace-nowrap">
                {isScraping ? "Fetching..." : "Fetch job →"}
              </button>
            </div>
            <p className="text-white/20 text-xs mt-1">Works with LinkedIn, Indeed, Greenhouse, Lever, Workday and more</p>
          </div>

          {jobDescription && !showManualJD && (
            <div className="mb-6 bg-green-500/10 border border-green-500/20 rounded-xl p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-400 text-sm font-medium">✓ Job fetched successfully</p>
                  {jobTitle && <p className="text-white/60 text-xs mt-0.5">{jobTitle}{company ? ` at ${company}` : ""}</p>}
                </div>
                <button onClick={() => setShowManualJD(!showManualJD)} className="text-white/30 hover:text-white/60 text-xs">Edit manually</button>
              </div>
            </div>
          )}

          {(showManualJD || (!jobUrl && !jobDescription)) && (
            <div className="mb-6">
              {showManualJD && (
                <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg px-4 py-2 mb-3">
                  <p className="text-yellow-400 text-xs">Could not fetch that URL. Paste the job description below instead.</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <label className="block text-xs text-white/40 mb-1">Job title</label>
                  <input type="text" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="e.g. Software Engineer" className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-white/20 focus:outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-xs text-white/40 mb-1">Company</label>
                  <input type="text" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="e.g. Google" className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-white/20 focus:outline-none focus:border-blue-500" />
                </div>
              </div>
              <label className="block text-xs text-white/40 mb-1">Job description</label>
              <textarea value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} placeholder="Paste the full job description here..." rows={6} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 focus:outline-none focus:border-blue-500 resize-none" />
            </div>
          )}

          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-white/70">GitHub profile <span className="text-white/30 text-xs">(optional)</span></label>
              {githubData && <span className="text-green-400 text-xs">✓ {githubData.repoCount} repos loaded</span>}
            </div>
            <div className="flex gap-3">
              <input type="url" value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} placeholder="https://github.com/yourusername" className="flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white placeholder-white/20 focus:outline-none focus:border-blue-500" />
              <button onClick={handleFetchGithub} disabled={!githubUrl.trim() || isFetchingGithub} className="bg-white/10 hover:bg-white/20 disabled:bg-white/5 disabled:text-white/20 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap">
                {isFetchingGithub ? "Loading..." : "Load GitHub"}
              </button>
            </div>
          </div>

          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-white/70">Your resume</label>
              <span className={`text-xs ${resumeText.length > 50 ? "text-green-400" : "text-white/30"}`}>{resumeText.length > 50 ? "✓ Ready" : `${resumeText.length} chars`}</span>
            </div>
            <textarea value={resumeText} onChange={(e) => setResumeText(e.target.value)} placeholder="Paste your full resume text here..." rows={12} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 focus:outline-none focus:border-blue-500 resize-none" />
          </div>

          <button onClick={handleAnalyze} disabled={!isReady || isAnalyzing} className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-white/10 disabled:text-white/30 disabled:cursor-not-allowed text-white font-semibold py-4 rounded-xl transition-colors text-lg">
            {isAnalyzing ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>
                Analyzing with Claude AI...
              </span>
            ) : "Analyze my application →"}
          </button>

          {!isReady && <p className="text-center text-white/20 text-sm mt-3">{!resumeText.trim() && !jobDescription.trim() ? "Paste your resume and add a job to continue" : !resumeText.trim() ? "Paste your resume to continue" : "Add a job description to continue"}</p>}
        </div>

        <div className="flex flex-wrap gap-3 justify-center mt-8">
          {["Fit Score", "Resume Optimizer", "Cover Letter", "Outreach", "Q&A Answers"].map((f) => (
            <div key={f} className="bg-white/5 border border-white/10 rounded-full px-4 py-1.5 text-sm text-white/50">{f}</div>
          ))}
        </div>
      </div>
    </main>
  );
}