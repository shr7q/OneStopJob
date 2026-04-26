"use client";
import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { useParams } from "next/navigation";

export default function AnalyzePage() {
  const { contextId } = useParams();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("fit");
  const [coverLetterText, setCoverLetterText] = useState("");
  const [copied, setCopied] = useState(false);
  const [outreachData, setOutreachData] = useState<any>(null);
  const [outreachLoading, setOutreachLoading] = useState(false);
  const [outreachError, setOutreachError] = useState("");
  const [expandedContact, setExpandedContact] = useState<number | null>(null);
  const [copiedEmail, setCopiedEmail] = useState("");
  const [qaData, setQaData] = useState<any>(null);
  const [qaLoading, setQaLoading] = useState(false);
  const [qaError, setQaError] = useState("");
  const [customQuestion, setCustomQuestion] = useState("");
  const [copiedQA, setCopiedQA] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      if (!contextId) { setLoading(false); return; }
      const docRef = doc(db, "jobContexts", contextId as string);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const d = docSnap.data();
        setData(d);
        setCoverLetterText(d.coverLetter || "");
      }
      setLoading(false);
    };
    fetchData();
  }, [contextId]);

  const handleCopy = () => { navigator.clipboard.writeText(coverLetterText); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  const handleDownload = () => { const blob = new Blob([coverLetterText], { type: "text/plain" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = `cover-letter-${data?.company || "job"}.txt`; a.click(); URL.revokeObjectURL(url); };
  const handleDownloadPDF = () => { const w = window.open("", "_blank"); if (!w) return; w.document.write(`<!DOCTYPE html><html><head><title>Cover Letter</title><style>body{font-family:Georgia,serif;font-size:12pt;line-height:1.8;max-width:700px;margin:60px auto;color:#1a1a1a;padding:0 40px}.h{margin-bottom:40px}.h h2{font-size:14pt;font-weight:bold;margin:0 0 4px}.h p{color:#555;font-size:11pt;margin:0}hr{border:none;border-top:1px solid #ddd;margin:24px 0}.b{white-space:pre-wrap;font-size:12pt;line-height:1.9}</style></head><body><div class="h"><h2>${data?.jobTitle||""}</h2><p>${data?.company||""}</p></div><hr/><div class="b">${coverLetterText.replace(/\n/g,"<br/>")}</div><script>window.onload=function(){window.print();window.onafterprint=function(){window.close()}}<\/script></body></html>`); w.document.close(); };
  const handleFindContacts = async () => { if (!data?.company || !data?.jobTitle) { setOutreachError("Company and job title required."); return; } setOutreachLoading(true); setOutreachError(""); try { const res = await fetch("/api/outreach", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ company: data.company, jobTitle: data.jobTitle, resumeText: data.resumeText }) }); const result = await res.json(); if (result.error) setOutreachError(result.error); else setOutreachData(result); } catch (e) { setOutreachError("Failed to find contacts."); } setOutreachLoading(false); };
  const handleCopyEmail = (text: string, id: string) => { navigator.clipboard.writeText(text); setCopiedEmail(id); setTimeout(() => setCopiedEmail(""), 2000); };
  const handleGenerateQA = async (question: string) => { setQaLoading(true); setQaError(""); try { const res = await fetch("/api/qa", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question, resumeText: data.resumeText, jobDescription: data.jobDescription, jobTitle: data.jobTitle, company: data.company, githubData: data.githubData || null }) }); const result = await res.json(); if (result.error) setQaError(result.error); else setQaData((prev: any) => ({ answers: prev ? [result, ...prev.answers] : [result] })); } catch (e) { setQaError("Failed to generate answer."); } setQaLoading(false); };
  const handleCopyQA = (text: string, id: string) => { navigator.clipboard.writeText(text); setCopiedQA(id); setTimeout(() => setCopiedQA(""), 2000); };

  if (loading) return <div className="min-h-screen bg-black text-white flex items-center justify-center"><div className="text-center"><div className="w-12 h-12 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" /><p className="text-white/50">Loading...</p></div></div>;
  if (!data) return <div className="min-h-screen bg-black text-white flex items-center justify-center"><p className="text-white/50">Analysis not found.</p></div>;

  const tabs = [{ id: "fit", label: "Fit Score" }, { id: "resume", label: "Resume" }, { id: "cover", label: "Cover Letter" }, { id: "outreach", label: "Outreach" }, { id: "qa", label: "Q&A Answers" }];

  return (
    <main className="min-h-screen bg-black text-white">
      <nav className="flex items-center justify-between px-8 py-5 border-b border-white/10">
        <a href="/" className="flex items-center gap-2"><div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center font-bold text-sm">O</div><span className="font-semibold text-lg">OneStopJob</span></a>
        <div className="text-white/40 text-sm">{data.jobTitle} {data.company ? `at ${data.company}` : ""}</div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-10">
        <div className="mb-8"><h1 className="text-2xl font-bold mb-1">{data.jobTitle || "Job"} {data.company ? `— ${data.company}` : ""}</h1><p className="text-white/40 text-sm">Analysis complete</p></div>

        <div className="flex gap-1 mb-8 border-b border-white/10 overflow-x-auto">
          {tabs.map((tab) => (<button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`px-5 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === tab.id ? "border-blue-500 text-white" : "border-transparent text-white/40 hover:text-white/70"}`}>{tab.label}</button>))}
        </div>

        {activeTab === "fit" && (
          <div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-white/5 border border-white/10 rounded-xl p-5"><p className="text-white/40 text-xs mb-1">Overall fit</p><p className={`text-4xl font-bold ${data.fitScore.overall_fit >= 70 ? "text-green-400" : data.fitScore.overall_fit >= 50 ? "text-yellow-400" : "text-red-400"}`}>{data.fitScore.overall_fit}%</p></div>
              {Object.entries(data.fitScore.breakdown).map(([key, val]) => (<div key={key} className="bg-white/5 border border-white/10 rounded-xl p-5"><p className="text-white/40 text-xs mb-1 capitalize">{key.replace(/_/g, " ")}</p><p className="text-2xl font-bold">{val as number}%</p></div>))}
            </div>
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-5 mb-6"><p className="text-blue-300 text-sm leading-relaxed">{data.fitScore.summary}</p></div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white/5 border border-white/10 rounded-xl p-5"><h3 className="font-semibold text-green-400 mb-4">Strengths</h3><ul className="space-y-2">{data.fitScore.strengths.map((s: string, i: number) => (<li key={i} className="flex items-start gap-2 text-sm text-white/70"><span className="text-green-400 mt-0.5">+</span>{s}</li>))}</ul></div>
              <div className="bg-white/5 border border-white/10 rounded-xl p-5"><h3 className="font-semibold text-red-400 mb-4">Gaps to address</h3><ul className="space-y-2">{data.fitScore.gaps.map((g: string, i: number) => (<li key={i} className="flex items-start gap-2 text-sm text-white/70"><span className="text-red-400 mt-0.5">!</span>{g}</li>))}</ul></div>
            </div>
            <div className="mt-6 flex gap-3">
              <button onClick={() => setActiveTab("resume")} className="bg-blue-500 hover:bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors">View optimized resume →</button>
              <button onClick={() => setActiveTab("cover")} className="bg-white/10 hover:bg-white/20 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors">View cover letter →</button>
            </div>
          </div>
        )}

        {activeTab === "resume" && (
          <div>
            <div className="flex items-center gap-4 mb-8 flex-wrap">
              <div className="bg-white/5 border border-white/10 rounded-xl p-5"><p className="text-white/40 text-xs mb-1">Original score</p><p className="text-3xl font-bold text-red-400">{data.fitScore.overall_fit}%</p></div>
              <div className="text-2xl text-white/30">→</div>
              <div className="bg-white/5 border border-white/10 rounded-xl p-5"><p className="text-white/40 text-xs mb-1">Optimized score</p><p className="text-3xl font-bold text-green-400">{data.optimizedResume.new_fit_score}%</p></div>
              <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-5"><p className="text-white/40 text-xs mb-1">Improvement</p><p className="text-3xl font-bold text-green-400">+{data.optimizedResume.new_fit_score - data.fitScore.overall_fit}%</p></div>
            </div>
            <h3 className="font-semibold mb-4">Changes made by AI</h3>
            <div className="space-y-4 mb-8">
              {data.optimizedResume.changes.map((change: any, i: number) => (
                <div key={i} className="bg-white/5 border border-white/10 rounded-xl p-5">
                  <div className="bg-red-500/10 border-l-2 border-red-500 pl-3 py-1 text-sm text-red-300 line-through mb-2">{change.original}</div>
                  <div className="bg-green-500/10 border-l-2 border-green-500 pl-3 py-1 text-sm text-green-300 mb-2">{change.improved}</div>
                  <p className="text-white/30 text-xs">{change.reason}</p>
                </div>
              ))}
            </div>
            <h3 className="font-semibold mb-4">Full optimized resume</h3>
            <div className="bg-white/5 border border-white/10 rounded-xl p-6"><pre className="text-sm text-white/70 whitespace-pre-wrap font-mono leading-relaxed">{data.optimizedResume.optimized_resume}</pre></div>
          </div>
        )}

        {activeTab === "cover" && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div><h2 className="text-xl font-semibold">Cover letter</h2><p className="text-white/40 text-sm mt-1">AI-generated for this role</p></div>
              <div className="flex gap-3">
                <button onClick={handleCopy} className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">{copied ? "✓ Copied!" : "Copy"}</button>
                <button onClick={handleDownloadPDF} className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">Download PDF</button>
                <button onClick={handleDownload} className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">Download .txt</button>
              </div>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-6 mb-4">
              <div className="mb-4 pb-4 border-b border-white/10"><p className="font-medium text-sm">{data.jobTitle}{data.company ? ` — ${data.company}` : ""}</p><p className="text-white/40 text-xs">Click to edit</p></div>
              <textarea value={coverLetterText} onChange={(e) => setCoverLetterText(e.target.value)} rows={16} className="w-full bg-transparent text-white/80 text-sm leading-relaxed resize-none focus:outline-none" placeholder="Cover letter will appear here..." />
            </div>
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4"><p className="text-blue-300 text-xs">Tip: "Download PDF" opens print dialog — select "Save as PDF".</p></div>
          </div>
        )}

        {activeTab === "outreach" && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div><h2 className="text-xl font-semibold">Recruiter outreach</h2><p className="text-white/40 text-sm mt-1">Find real contacts and get personalized cold emails</p></div>
              {!outreachData && <button onClick={handleFindContacts} disabled={outreachLoading} className="bg-blue-500 hover:bg-blue-600 disabled:bg-white/10 disabled:text-white/30 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors">{outreachLoading ? "Finding..." : "Find contacts →"}</button>}
            </div>
            {!outreachData && !outreachLoading && !outreachError && (
              <div className="bg-white/5 border border-white/10 rounded-xl p-10 text-center">
                <div className="text-4xl mb-4">📬</div>
                <h3 className="font-semibold mb-2">Find recruiters at {data.company}</h3>
                <p className="text-white/40 text-sm mb-6">Search Hunter.io for real emails and generate personalized cold emails.</p>
                <button onClick={handleFindContacts} className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg text-sm font-medium transition-colors">Find contacts →</button>
              </div>
            )}
            {outreachLoading && <div className="bg-white/5 border border-white/10 rounded-xl p-10 text-center"><div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" /><p className="text-white/50 text-sm">Searching Hunter.io...</p></div>}
            {outreachError && <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-5 mb-4"><p className="text-red-400 text-sm">{outreachError}</p><button onClick={handleFindContacts} className="text-red-400 text-xs underline mt-2">Try again</button></div>}
            {outreachData && (
              <div className="space-y-4">
                {outreachData.contacts?.length === 0 ? (
                  <div className="bg-white/5 border border-white/10 rounded-xl p-8 text-center"><p className="text-white/50 text-sm">No contacts found for {data.company}.</p></div>
                ) : (
                  <>
                    <div className="flex items-center gap-2 mb-2"><span className="text-green-400 text-sm">✓</span><span className="text-white/60 text-sm">Found {outreachData.contacts.length} contacts at {outreachData.domain}</span></div>
                    {outreachData.contacts.map((contact: any, i: number) => (
                      <div key={i} className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
                        <div className="flex items-center justify-between p-5 cursor-pointer hover:bg-white/5 transition-colors" onClick={() => setExpandedContact(expandedContact === i ? null : i)}>
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-blue-500/20 rounded-full flex items-center justify-center text-blue-400 font-semibold text-sm">{contact.name ? contact.name[0].toUpperCase() : "?"}</div>
                            <div><p className="font-medium text-sm">{contact.name || "Unknown"}</p><p className="text-white/40 text-xs">{contact.title}</p></div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="bg-white/10 rounded-lg px-3 py-1"><p className="text-white/60 text-xs font-mono">{contact.email}</p></div>
                            <div className={`w-2 h-2 rounded-full ${contact.confidence >= 90 ? "bg-green-400" : contact.confidence >= 70 ? "bg-yellow-400" : "bg-red-400"}`} />
                            <span className="text-white/30 text-xs">{expandedContact === i ? "▲" : "▼"}</span>
                          </div>
                        </div>
                        {expandedContact === i && contact.emails && (
                          <div className="border-t border-white/10 p-5 space-y-4">
                            <div>
                              <div className="flex items-center justify-between mb-2"><span className="text-xs font-medium text-white/60 uppercase tracking-wide">Cold intro</span><button onClick={() => handleCopyEmail(`Subject: ${contact.emails.cold_email.subject}\n\n${contact.emails.cold_email.body}`, `cold-${i}`)} className="text-xs text-blue-400 hover:text-blue-300">{copiedEmail === `cold-${i}` ? "✓ Copied!" : "Copy"}</button></div>
                              <div className="bg-black/30 rounded-lg p-4"><p className="text-white/40 text-xs mb-1">Subject: <span className="text-white/70">{contact.emails.cold_email.subject}</span></p><p className="text-white/70 text-sm leading-relaxed whitespace-pre-wrap mt-2">{contact.emails.cold_email.body}</p></div>
                            </div>
                            <div>
                              <div className="flex items-center justify-between mb-2"><span className="text-xs font-medium text-white/60 uppercase tracking-wide">Follow-up</span><button onClick={() => handleCopyEmail(`Subject: ${contact.emails.followup_email.subject}\n\n${contact.emails.followup_email.body}`, `followup-${i}`)} className="text-xs text-blue-400 hover:text-blue-300">{copiedEmail === `followup-${i}` ? "✓ Copied!" : "Copy"}</button></div>
                              <div className="bg-black/30 rounded-lg p-4"><p className="text-white/40 text-xs mb-1">Subject: <span className="text-white/70">{contact.emails.followup_email.subject}</span></p><p className="text-white/70 text-sm leading-relaxed whitespace-pre-wrap mt-2">{contact.emails.followup_email.body}</p></div>
                            </div>
                            <div className="flex items-center gap-2 pt-2"><div className={`w-2 h-2 rounded-full ${contact.confidence >= 90 ? "bg-green-400" : contact.confidence >= 70 ? "bg-yellow-400" : "bg-red-400"}`} /><span className="text-white/30 text-xs">Confidence: {contact.confidence}%</span></div>
                          </div>
                        )}
                      </div>
                    ))}
                    <div className="bg-white/5 border border-white/10 rounded-xl p-4 mt-4"><p className="text-white/30 text-xs">Powered by Hunter.io · Always personalize before sending</p></div>
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === "qa" && (
          <div>
            <div className="mb-6"><h2 className="text-xl font-semibold">Application Q&A</h2><p className="text-white/40 text-sm mt-1">Paste any question from the application form and get a personalized 50-100 word answer.</p></div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-5 mb-6">
              <label className="block text-sm font-medium text-white/70 mb-3">Paste a question from the application form</label>
              <textarea value={customQuestion} onChange={(e) => setCustomQuestion(e.target.value)} placeholder={`e.g. Why do you want to work at ${data.company || "this company"}?`} rows={4} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder-white/20 focus:outline-none focus:border-blue-500 resize-none mb-3" />
              <button onClick={() => { if (customQuestion.trim()) { handleGenerateQA(customQuestion.trim()); setCustomQuestion(""); } }} disabled={!customQuestion.trim() || qaLoading} className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-white/10 disabled:text-white/30 disabled:cursor-not-allowed text-white font-medium py-3 rounded-lg text-sm transition-colors">
                {qaLoading ? "Generating..." : "Generate answer →"}
              </button>
            </div>
            {qaError && <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-4"><p className="text-red-400 text-sm">{qaError}</p></div>}
            {qaData && qaData.answers.length > 0 && (
              <div className="space-y-4">
                <p className="text-white/40 text-xs uppercase tracking-wide">{qaData.answers.length} answer{qaData.answers.length > 1 ? "s" : ""} generated</p>
                {qaData.answers.map((item: any, i: number) => (
                  <div key={i} className="bg-white/5 border border-white/10 rounded-xl p-5">
                    <div className="flex items-start justify-between gap-4 mb-3"><p className="text-sm font-medium text-blue-300">{item.question}</p><button onClick={() => handleCopyQA(item.answer, `qa-${i}`)} className="text-xs text-white/40 hover:text-blue-400 whitespace-nowrap transition-colors">{copiedQA === `qa-${i}` ? "✓ Copied!" : "Copy"}</button></div>
                    <p className="text-white/70 text-sm leading-relaxed">{item.answer}</p>
                    <p className="text-white/20 text-xs mt-3">{item.answer.split(" ").length} words</p>
                  </div>
                ))}
              </div>
            )}
            {(!qaData || qaData.answers.length === 0) && !qaLoading && <div className="text-center py-10 text-white/20 text-sm">Paste a question above to get started</div>}
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 mt-6"><p className="text-white/30 text-xs">Tip: Click Copy to paste directly into the application form.</p></div>
          </div>
        )}
      </div>
    </main>
  );
}