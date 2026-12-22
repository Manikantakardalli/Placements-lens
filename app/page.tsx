"use client";

import {
  ArrowDownToLine,
  ArrowRight,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  CircleHelp,
  FileText,
  History,
  LoaderCircle,
  LockKeyhole,
  MessageSquareText,
  Printer,
  RotateCcw,
  Sparkles,
  Target,
  Upload,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { HistorySchema, type Analysis, type Feedback, type HistoryEntry } from "@/lib/schemas";
import { sampleJobDescription, sampleResume } from "@/lib/sample";

const HISTORY_KEY = "placementlens-history-v1";

export default function Home() {
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [pdf, setPdf] = useState<File | null>(null);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"match" | "interview">("match");
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [feedback, setFeedback] = useState<Record<number, Feedback>>({});
  const [feedbackLoading, setFeedbackLoading] = useState<number | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(HISTORY_KEY);
      if (saved) {
        const parsed = HistorySchema.safeParse(JSON.parse(saved));
        if (parsed.success) setHistory(parsed.data);
      }
    } catch {
      setError("Your browser's saved history could not be read. You can still run a new analysis.");
    }
  }, []);

  function persistHistory(next: HistoryEntry[]) {
    setHistory(next);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch {
      setError("Browser storage is full; this analysis will not be added to history.");
    }
  }

  function loadSample() {
    setResumeText(sampleResume);
    setJobDescription(sampleJobDescription);
    setPdf(null);
    setError("");
    fileInput.current && (fileInput.current.value = "");
  }

  async function runAnalysis() {
    setError("");
    setFeedback({});
    setAnswers({});
    if ((!resumeText.trim() && !pdf) || !jobDescription.trim()) {
      setError("Add your resume and the job description to get started.");
      return;
    }

    setLoading(true);
    try {
      let response: Response;
      if (pdf) {
        const form = new FormData();
        form.append("resumePdf", pdf);
        form.append("resumeText", resumeText);
        form.append("jobDescription", jobDescription);
        response = await fetch("/api/analyze", { method: "POST", body: form });
      } else {
        response = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ resumeText, jobDescription }),
        });
      }

      const result = (await response.json()) as { analysis?: Analysis; error?: string };
      if (!response.ok || !result.analysis) {
        throw new Error(result.error ?? "Analysis failed. Please try again.");
      }
      setAnalysis(result.analysis);
      setTab("match");
      const entry: HistoryEntry = {
        id: `${Date.now()}`,
        createdAt: new Date().toISOString(),
        analysis: result.analysis,
        jobDescription,
      };
      persistHistory([entry, ...history].slice(0, 5));
      window.setTimeout(() => {
        document.getElementById("results")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 50);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function checkAnswer(index: number) {
    if (!analysis) return;
    setError("");
    setFeedbackLoading(index);
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: analysis.interviewQuestions[index].question,
          answer: answers[index] ?? "",
          jobDescription,
        }),
      });
      const result = (await response.json()) as { feedback?: Feedback; error?: string };
      if (!response.ok || !result.feedback) {
        throw new Error(result.error ?? "Could not check this answer.");
      }
      setFeedback((previous) => ({ ...previous, [index]: result.feedback! }));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not check this answer.");
    } finally {
      setFeedbackLoading(null);
    }
  }

  function exportMarkdown() {
    if (!analysis) return;
    const markdown = [
      "# PlacementLens — Resume Match Report",
      "",
      `**Overall fit: ${analysis.fitScore}/100**`,
      "",
      analysis.scoreExplanation,
      "",
      "## Matched skills",
      ...analysis.matchedSkills.map((skill) => `- ${skill}`),
      "",
      "## Skills to build or highlight",
      ...analysis.missingKeywords.map((skill) => `- ${skill}`),
      "",
      "## Resume bullet ideas",
      ...analysis.rewrittenBullets.map((bullet) => `- ${bullet}`),
      "",
      "## Interview practice",
      ...analysis.interviewQuestions.flatMap((item) => [
        `### ${item.type}: ${item.question}`,
        `Hint: ${item.hint}`,
        "",
      ]),
      "",
      "_Generated with PlacementLens. Review every suggestion for accuracy before using it._",
    ].join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([markdown], { type: "text/markdown" }));
    link.download = "placementlens-report.md";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  function selectHistory(entry: HistoryEntry) {
    setAnalysis(entry.analysis);
    setJobDescription(entry.jobDescription);
    setTab("match");
    setError("");
    setFeedback({});
    setAnswers({});
    document.getElementById("results")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function clearHistory() {
    persistHistory([]);
  }

  return (
    <main>
      <header className="topbar no-print">
        <a className="brand" href="#" aria-label="PlacementLens home">
          <span className="brand-mark"><Target size={19} strokeWidth={2.2} /></span>
          <span>Placement<span className="brand-light">Lens</span></span>
        </a>
        <div className="topbar-right">
          <span className="topbar-note"><span className="status-dot" /> Your next opportunity, in focus</span>
          <a className="header-link" href="#workspace">Get started <ArrowRight size={14} /></a>
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> YOUR CAREER, WITH CLARITY</div>
          <h1>Make your next move<br />with <span>confidence.</span></h1>
          <p>See how your resume fits the role. Practice what comes next.</p>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="orbit orbit-one" /><div className="orbit orbit-two" />
          <div className="hero-orb"><Target size={39} strokeWidth={1.2} /></div>
          <div className="float-card float-card-top"><span className="float-icon"><Sparkles size={14} /></span> A clearer path forward</div>
          <div className="float-card float-card-bottom"><span className="float-score">82</span><span>role alignment<br /><small>looking promising</small></span></div>
          <span className="sparkle sparkle-one">✳</span><span className="sparkle sparkle-two">✦</span>
        </div>
      </section>

      <section className="workspace-wrap" id="workspace">
        <div className="section-heading">
          <div><span className="step-label">01 / START HERE</span><h2>Bring your next role into focus</h2></div>
          <button className="sample-button" onClick={loadSample}><Sparkles size={15} /> Load sample resume &amp; JD</button>
        </div>

        <div className="input-grid">
          <section className="input-card">
            <div className="card-title-row">
              <div className="card-title-icon"><FileText size={17} /></div>
              <div><h3>Your resume</h3><p>Paste your resume or add a PDF</p></div>
              <span className="input-count">{resumeText.length.toLocaleString()} / 25,000</span>
            </div>
            <div className="dropzone" role="button" tabIndex={0} aria-label="Choose a PDF resume or drop one here" onClick={() => fileInput.current?.click()} onKeyDown={(event) => {
              if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
                event.preventDefault();
                fileInput.current?.click();
              }
            }} onDragOver={(event) => event.preventDefault()} onDrop={(event) => {
              event.preventDefault();
              const file = event.dataTransfer.files[0];
              if (file) setPdf(file);
            }}>
              <input ref={fileInput} type="file" accept=".pdf,application/pdf" className="hidden-input" onChange={(event) => setPdf(event.target.files?.[0] ?? null)} />
              {pdf ? <><div className="upload-icon success"><Check size={18} /></div><div className="upload-copy"><strong>{pdf.name}</strong><span>{(pdf.size / (1024 * 1024)).toFixed(1)} MB · PDF ready</span></div><button className="remove-file" aria-label="Remove PDF" onClick={(event) => { event.stopPropagation(); setPdf(null); if (fileInput.current) fileInput.current.value = ""; }}><X size={15} /></button></> :
                <><div className="upload-icon"><Upload size={17} /></div><div className="upload-copy"><strong>Drop a PDF here <span>or browse</span></strong><span>Text-based PDF · Up to 8 MB</span></div></>}
            </div>
            <div className="or-divider"><span>OR PASTE RESUME TEXT</span></div>
            <textarea className="text-input resume-input" value={resumeText} maxLength={25_000} onChange={(event) => { setResumeText(event.target.value); setPdf(null); }} placeholder={"Jamie Park\nComputer Science student · San Francisco, CA\n\nEDUCATION\nB.S. Computer Science, Pacific State University...\n\nEXPERIENCE\nSoftware Engineering Intern — Company Name..."} aria-label="Resume text" />
            <div className="field-foot"><span>Your resume stays yours. <LockKeyhole size={12} /></span><span>PDF or plain text</span></div>
          </section>

          <section className="input-card">
            <div className="card-title-row">
              <div className="card-title-icon lavender"><BriefcaseBusiness size={17} /></div>
              <div><h3>The role you want</h3><p>Paste the job description</p></div>
              <span className="input-count">{jobDescription.length.toLocaleString()} / 15,000</span>
            </div>
            <div className="role-tip"><CircleHelp size={15} /><span>Include responsibilities and qualifications for the most useful match.</span></div>
            <textarea className="text-input jd-input" value={jobDescription} maxLength={15_000} onChange={(event) => setJobDescription(event.target.value)} placeholder={"Software Engineer Intern\n\nWhat you'll do:\nBuild product experiences with React and TypeScript...\n\nQualifications:\nCurrently pursuing a degree in Computer Science..."} aria-label="Job description" />
            <div className="field-foot"><span>Role details are only used for this analysis.</span><span>Plain text</span></div>
          </section>
        </div>

        <div className="action-row no-print">
          <div className="privacy-note"><LockKeyhole size={14} /><span>Private by design <b>·</b> Resume text is sent to your configured AI provider for analysis and isn’t stored in a public database. Only your last 5 results are saved locally in this browser.</span></div>
          <button className="analyze-button" onClick={runAnalysis} disabled={loading}>
            {loading ? <><LoaderCircle className="spin" size={17} /> Reading your fit...</> : <>Analyze my fit <ArrowRight size={16} /> </>}
          </button>
        </div>
        {error && <div className="error-banner" role="alert"><CircleHelp size={16} /><span>{error}</span><button onClick={() => setError("")} aria-label="Dismiss error"><X size={15} /></button></div>}
      </section>

      {history.length > 0 && <section className="history-strip no-print">
        <div className="history-heading"><History size={15} /><span>RECENT ANALYSES</span></div>
        <div className="history-items">{history.map((entry) => <button key={entry.id} className={`history-item ${analysis === entry.analysis ? "active" : ""}`} onClick={() => selectHistory(entry)}>
          <span className="history-score">{entry.analysis.fitScore}</span><span className="history-date">{new Date(entry.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span><ChevronDown size={13} className="history-chevron" />
        </button>)}</div>
        <button className="clear-history" onClick={clearHistory}>Clear</button>
      </section>}

      {analysis && <section className="results-section" id="results">
        <div className="results-topline">
          <div><span className="step-label">02 / YOUR RESULTS</span><h2>A stronger application starts here.</h2><p className="results-subtitle">A thoughtful match, not a pass/fail verdict. Use these insights to tell your story.</p></div>
          <div className="result-actions no-print">
            <button className="secondary-button" onClick={exportMarkdown}><ArrowDownToLine size={15} /> Export .md</button>
            <button className="secondary-button" onClick={() => window.print()}><Printer size={15} /> Print</button>
          </div>
        </div>
        <div className="result-tabs no-print" role="tablist">
          <button className={tab === "match" ? "selected" : ""} onClick={() => setTab("match")} role="tab" aria-selected={tab === "match"}><Target size={15} /> Resume match</button>
          <button className={tab === "interview" ? "selected" : ""} onClick={() => setTab("interview")} role="tab" aria-selected={tab === "interview"}><MessageSquareText size={15} /> Interview practice <span className="tab-count">5</span></button>
        </div>

        {tab === "match" ? <div className="result-content">
          <div className="score-card">
            <div className="score-gauge" style={{ "--score": `${analysis.fitScore}%` } as React.CSSProperties}><div><strong>{analysis.fitScore}</strong><span>/ 100</span></div></div>
            <div className="score-copy"><span className="score-label">YOUR ROLE ALIGNMENT</span><h3>{analysis.fitScore >= 80 ? "A strong place to start." : analysis.fitScore >= 60 ? "A promising foundation." : "Room to grow into this role."}</h3><p>{analysis.scoreExplanation}</p><small>Based on demonstrated skills, experience, and role alignment — not a hiring prediction.</small></div>
            <div className="score-stamp"><Sparkles size={18} /><span>YOUR<br />SNAPSHOT</span></div>
          </div>
          <div className="insight-grid">
            <article className="insight-card matched-card"><div className="insight-heading"><span className="insight-icon matched-icon"><Check size={15} /></span><div><h3>Already in your corner</h3><p>Skills and strengths your resume shows</p></div><span className="pill-count">{analysis.matchedSkills.length}</span></div>
              {analysis.matchedSkills.length ? <div className="tag-list">{analysis.matchedSkills.map((skill) => <span className="skill-tag matched-tag" key={skill}><Check size={11} />{skill}</span>)}</div> : <p className="empty-note">No direct skill matches surfaced. Review your resume wording.</p>}
            </article>
            <article className="insight-card missing-card"><div className="insight-heading"><span className="insight-icon missing-icon"><Target size={15} /></span><div><h3>Worth a closer look</h3><p>Requirements not clearly evidenced yet</p></div><span className="pill-count">{analysis.missingKeywords.length}</span></div>
              {analysis.missingKeywords.length ? <div className="tag-list">{analysis.missingKeywords.map((skill) => <span className="skill-tag missing-tag" key={skill}>{skill}</span>)}</div> : <p className="empty-note">The role&apos;s key requirements appear covered.</p>}
              <p className="tiny-note">A missing keyword isn&apos;t a gap in your ability — it may just need clearer evidence.</p>
            </article>
          </div>
          <article className="bullets-card"><div className="bullets-header"><div><span className="step-label">MAKE YOUR EXPERIENCE LAND</span><h3>Three ways to sharpen your story</h3></div><span className="editable-note"><Sparkles size={13} /> Starting points — keep them truthful</span></div>
            <div className="bullet-list">{analysis.rewrittenBullets.map((bullet, index) => <div className="bullet-row" key={`${index}-${bullet}`}><span className="bullet-number">0{index + 1}</span><p>{bullet}</p><span className="bullet-arrow"><ArrowRight size={15} /></span></div>)}</div>
            <p className="bullet-disclaimer">AI suggestions can miss context. Edit each bullet to reflect only what you actually did — add real metrics where you have them.</p>
          </article>
        </div> : <div className="interview-content">
          <div className="interview-intro"><div className="interview-badge"><MessageSquareText size={17} /></div><div><span className="step-label">03 / PRACTICE OUT LOUD</span><h3>Make the interview yours.</h3><p>Five prompts shaped around this role. Take your time — there&apos;s no timer here.</p></div></div>
          <div className="question-list">{analysis.interviewQuestions.map((item, index) => <article className="question-card" key={`${index}-${item.question}`}>
            <div className="question-top"><span className="question-index">{String(index + 1).padStart(2, "0")}</span><span className={`question-type ${item.type.toLowerCase()}`}>{item.type}</span></div>
            <h4>{item.question}</h4>
            <div className="hint-row"><CircleHelp size={14} /><span><b>A thought to get you started:</b> {item.hint}</span></div>
            <label className="answer-label" htmlFor={`answer-${index}`}>YOUR ANSWER <span>Use a real example when you can.</span></label>
            <textarea id={`answer-${index}`} className="answer-input" value={answers[index] ?? ""} onChange={(event) => setAnswers((previous) => ({ ...previous, [index]: event.target.value }))} placeholder="Take a moment to think it through, then write it as you might say it..." maxLength={8_000} />
            <div className="answer-footer"><span>{(answers[index] ?? "").length} / 8,000</span><button className="feedback-button" onClick={() => checkAnswer(index)} disabled={feedbackLoading !== null || (answers[index] ?? "").trim().length < 10}>
              {feedbackLoading === index ? <><LoaderCircle className="spin" size={14} /> Reviewing...</> : <>Check my answer <ArrowRight size={14} /></>}
            </button></div>
            {feedback[index] && <div className="feedback-panel"><div className="feedback-title"><Sparkles size={15} /><strong>Coach&apos;s notes</strong></div><p>{feedback[index].feedback}</p>
              <div className="feedback-columns"><div><b>What worked</b>{feedback[index].strengths.map((point) => <span key={point}><Check size={12} />{point}</span>)}</div><div><b>Try next</b>{feedback[index].improvements.map((point) => <span key={point}><ArrowRight size={12} />{point}</span>)}</div></div>
            </div>}
          </article>)}</div>
        </div>}
        <div className="results-footer"><span><LockKeyhole size={13} /> Your resume text is not saved with this history.</span><button onClick={() => { setAnalysis(null); setError(""); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="start-over no-print"><RotateCcw size={13} /> Start a new analysis</button></div>
      </section>}

      <footer className="footer no-print"><a className="brand footer-brand" href="#"><span className="brand-mark"><Target size={16} /></span><span>Placement<span className="brand-light">Lens</span></span></a><span>Thoughtful tools for your next chapter.</span><a href="#workspace">Back to top ↑</a></footer>
    </main>
  );
}
