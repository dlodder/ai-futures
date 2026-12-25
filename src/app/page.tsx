"use client";
import React, { useState, useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";

// ============================================================
// SHARED STYLES & COMPONENTS
// ============================================================

const PRACTICE_NAME = "PracticeEdge";

const FONT_LINK = "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap";

const SectionHeader = ({ label }: { label: string }) => (
  <div style={{ fontSize: 16, fontWeight: 600, letterSpacing: 1.5, textTransform: "uppercase", color: "#E2EAF2", marginBottom: 16 }}>
    {label}
  </div>
);

const Card = ({ children, style = {} }: { children: React.ReactNode; style?: React.CSSProperties }) => (
  <div style={{ background: "rgba(16,34,66,0.5)", border: "1px solid rgba(148,163,184,0.1)", borderRadius: 12, padding: 24, ...style }}>
    {children}
  </div>
);

const DotList = ({ items, color, dimColor = "#E2EAF2" }: { items: string[]; color?: string; dimColor?: string }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
    {items.map((item, i) => (
      <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
        <div style={{ width: 6, height: 6, borderRadius: "50%", background: color || "#D0DAE6", marginTop: 7, flexShrink: 0, boxShadow: color ? `0 0 6px ${color}40` : "none" }} />
        <span style={{ fontSize: 17, color: dimColor, lineHeight: 1.55 }}>{item}</span>
      </div>
    ))}
  </div>
);

// ============================================================
// GLIDE STACK DATA
// ============================================================

const dataLayer = [
  { id: "rcm", title: "Revenue Cycle Management", color: "#3B82F6", items: ["Claims (837P / 837I)", "Prior authorization", "EOB / ERA processing", "J-code billing", "Denial management", "CAR-T billing", "Remittance reconciliation"] },
  { id: "inventory", title: "Inventory Management", color: "#8B5CF6", items: ["Drug stock levels", "Lot & serial tracking", "Cold chain monitoring", "Expiry management", "Reorder triggers", "Specialty drug handling", "Warehouse fulfillment"] },
  { id: "pricing", title: "Distribution Pricing & Rebates", color: "#EC4899", items: ["WAC \u2014 wholesale acquisition cost", "Contract price", "OID discounts", "FFS distribution fees", "Buy-side rebates", "Net cost recovery", "Margin waterfall"] },
  { id: "gpo", title: "GPO Rebates", color: "#F59E0B", items: ["Manufacturer rebates", "Tier qualification logic", "GPO admin fees", "Rebate tier thresholds", "Contract compliance", "GVI rebate feeds", "Back-end economics"] },
  { id: "mid", title: "MID Data", color: "#10B981", items: ["In-office dispensing", "Practice Rx purchases", "PMID transactions", "Practice pharmacy ops", "Drug utilization rates", "Dispensing economics"] },
  { id: "payer", title: "Payer Policy Surveillance", color: "#06B6D4", items: ["Formulary status", "Step therapy requirements", "Prior auth criteria", "Coverage policies", "Preferred drug lists", "Mid-quarter changes", "Commercial & Medicare rules"] },
  { id: "biosimilar", title: "Biosimilar Utilization", color: "#EF4444", items: ["Reference drug tracking", "Biosimilar adoption rates", "Biosimilar selection", "Payer preference signals", "Cost delta analysis", "Interchangeability status"] },
  { id: "account", title: "Customer & Account Data", color: "#A78BFA", items: ["Practice demographics", "Account tier & segment", "Contract history", "Renewal dates & terms", "GPO affiliation", "Field rep assignments", "Retention risk signals"] },
];

const intelligenceLayer = [
  { id: "ml", title: "Machine Learning", subtitle: "Pattern recognition", color: "#8B5CF6", capabilities: ["Predictive pricing models", "Win / loss signal learning", "Margin forecasting", "Demand & utilization forecasting", "Anomaly detection", "Learning loops on deal outcomes"], usedBy: ["Nova 2.0", "X-Ray"] },
  { id: "prompting", title: "AI Prompting Tools", subtitle: "LLM interfaces", color: "#3B82F6", capabilities: ["Natural language to SQL", "Conversational Q&A on live data", "RAG \u2014 retrieval-augmented generation", "Document extraction & synthesis", "Explainable, grounded answers", "Pricing guidance chat"], usedBy: [PRACTICE_NAME, "Nova 2.0", "Titan", "X-Ray"] },
  { id: "agents", title: "Agents", subtitle: "Automated workflows", color: "#F59E0B", capabilities: ["24/7 payer policy surveillance", "Automated document extraction", "Deal orchestration pipelines", "Multi-step data acquisition", "Scheduled monitoring & alerting", "Approval workflow automation"], usedBy: ["Titan", "Nova 2.0", "X-Ray"] },
];

const projects = [
  { id: "titan", name: "Titan", tagline: "Payer policy intelligence", color: "#F59E0B", status: "Live", statusColor: "#10B981", description: "Eliminates the quarterly manual grind for payer policy tracking. Continuously monitors formularies, step therapy requirements, and preferred drug lists across oncology drugs and biosimilars \u2014 delivering verified, real-time coverage intelligence to prevent claim denials.", capabilities: ["24/7 automated payer surveillance", "Formulary & step therapy extraction", "Preferred drug list monitoring", "Audit-ready governance trail", "Real-time API + clean UI delivery"], dataInputs: ["Payer Policy Surveillance", "Biosimilar Utilization"], intelligenceUsed: ["Agents", "AI Prompting Tools"], impact: "Removes administrative barriers for cancer patients \u2014 ensures the right drug is verified before treatment, not after a denial." },
  { id: "nova", name: "Nova 2.0", tagline: "AI pricing engine", color: "#10B981", status: "Pilot", statusColor: "#8B5CF6", description: "Replaces the Excel-based pricing model end-to-end. Automates buy/sell economics across WAC, contract price, VCD, FFS, GPO admin fees, and OIDs. Phase 3 adds AI deal recommendations. Phase 4 deploys small-account autonomy and field enablement. Estimated $6\u201312M upside.", capabilities: ["Automated WAC / GPO / OID waterfall", "Real-time what-if scenario modeling", "AI deal recommendations (Phase 3)", "SOX-compliant approval workflows", "Drug-level and account-level P&L", "LLM pricing guidance chat"], dataInputs: ["Distribution Pricing & Rebates", "GPO Rebates", "Customer & Account Data"], intelligenceUsed: ["Machine Learning", "AI Prompting Tools"], impact: "$6\u201312M upside through improved pricing efficiency. Compresses analyst time per deal and systematically protects margin on every renewal." },
  { id: "xray", name: "X-Ray", tagline: "Drug pricing transparency", color: "#3B82F6", status: "Pilot", statusColor: "#8B5CF6", description: "Customer-facing solution delivering full drug pricing transparency and net cost recovery visibility to practices. Shows the complete cost walk from WAC through discounts and rebates to net price, then layers in reimbursement to reveal per-drug NCR. Built on the same shared data infrastructure as Nova.", capabilities: ["WAC-to-net-price cost walk per drug", "Net cost recovery (NCR) calculation", "Reimbursement vs. net price comparison", "Customer-facing and field rep views", "Real-time rebate feed integration"], dataInputs: ["Distribution Pricing & Rebates", "GPO Rebates"], intelligenceUsed: ["Machine Learning", "AI Prompting Tools", "Agents"], impact: "Gives practices and field reps full visibility into drug economics \u2014 pricing transparency that drives competitive market response and enables data-driven drug decisions at the point of care." },
  { id: "skynet", name: PRACTICE_NAME, tagline: "Dynamic QBR portal", color: "#EF4444", status: "Pilot", statusColor: "#8B5CF6", description: "Replaces the static PowerPoint QBR process. Pulls data from disparate sources into a unified schema and delivers it through a dynamic, interactive customer portal. The rep or customer can ask any question in natural language \u2014 converted to SQL on the fly against a live database.", capabilities: ["Automated data aggregation from all sources", "Dynamic customer-facing portal", "Natural language to SQL query engine", "Real-time distribution purchase analytics", "GPO rebate, PMID, biosimilar reporting", "Technology adoption tracking"], dataInputs: ["GPO Rebates", "MID Data", "Biosimilar Utilization", "Customer & Account Data"], intelligenceUsed: ["AI Prompting Tools"], impact: "Moves from a static PowerPoint deck with manual data gathering to a live customer experience. Eliminates hours of rep prep time per QBR cycle." },
  { id: "savingsiq", name: "SavingsIQ", tagline: "GPO rebate modeling", color: "#A3E635", status: "Prototype", statusColor: "#F59E0B", description: "Replaces the multi-tab Excel workbook GPO analysts use to estimate rebate outcomes. Models rebate value for GPO prospects and members across contract programs, checks every assumed rate against contract ceilings, compares scenarios side by side, and keeps a full audit trail.", capabilities: ["Scenario comparison across contract programs", "Three-state contract ceiling check", "Native program resolution", "Append-only assumption audit trail", "Reconciled to the legacy workbook"], dataInputs: ["GPO Rebates", "Distribution Pricing & Rebates"], intelligenceUsed: [], impact: "Turns a three-week, cross-functional spreadsheet exercise into a live, defensible economic comparison for competitive GPO pursuits." },
  { id: "retentioniq", name: "RetentionIQ", tagline: "Patient retention", color: "#F472B6", status: "Building", statusColor: "#F59E0B", description: "Finds patients falling behind on scheduled treatment, shows staff why each one is at risk, and helps coordinators reach the patient and record what happened. Built first for retina practices; oncology is next.", capabilities: ["Daily at-risk worklist", "Explained risk factors on every flag", "Call outcome and barrier logging", "Retention trends by physician", "Configurable expected treatment intervals"], dataInputs: ["Practice scheduling & treatment history"], intelligenceUsed: [], impact: "Turns quiet gaps in care into a daily, explained outreach list so fewer patients are lost to follow-up." },
];

// ============================================================
// SHARED NAV TYPE
// ============================================================

type Navigate = (id: string) => void;

const CrossLink = ({ label, target, onNavigate, color = "#3B82F6" }: { label: string; target: string; onNavigate: Navigate; color?: string }) => (
  <button onClick={() => onNavigate(target)} style={{ background: `${color}10`, border: `1px solid ${color}35`, borderRadius: 8, padding: "10px 16px", cursor: "pointer", outline: "none", display: "inline-flex", alignItems: "center", gap: 10, transition: "all 0.2s ease" }}>
    <span style={{ fontSize: 15, fontWeight: 600, color }}>{label}</span>
    <svg width="14" height="14" viewBox="0 0 14 14"><path d="M2 7 H11 M7.5 3.5 L11 7 L7.5 10.5" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
  </button>
);

// ============================================================
// DATA DOMAINS (shown on Data Platform)
// ============================================================

function DataDomainsSection() {
  const [activeDataBucket, setActiveDataBucket] = useState<number | null>(null);
  const selectedBucket = activeDataBucket !== null ? dataLayer[activeDataBucket] : null;
  return (
    <div>
      <SectionHeader label="Data Domains" />
      <p style={{ fontSize: 15, color: "#D0DAE6", margin: "-6px 0 16px", lineHeight: 1.6, maxWidth: 820 }}>The eight data domains Bolt Data unifies. Click any domain to see its full inventory.</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
        {dataLayer.map((bucket, i) => (
          <div key={bucket.id} onClick={() => setActiveDataBucket(activeDataBucket === i ? null : i)} style={{ background: activeDataBucket === i ? `${bucket.color}14` : "rgba(16,34,66,0.6)", border: `1px solid ${activeDataBucket === i ? bucket.color + "40" : "rgba(148,163,184,0.12)"}`, borderRadius: 12, padding: "16px", cursor: "pointer", transition: "all 0.2s ease", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: bucket.color, opacity: activeDataBucket === i ? 1 : 0.35 }} />
            <div style={{ fontSize: 15, fontWeight: 600, color: bucket.color, marginBottom: 10, lineHeight: 1.3, minHeight: 34 }}>{bucket.title}</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
              {bucket.items.slice(0, 3).map((item, j) => (
                <span key={j} style={{ fontSize: 13, color: "#E2EAF2", background: "rgba(148,163,184,0.10)", border: "1px solid rgba(148,163,184,0.2)", borderRadius: 4, padding: "2px 7px" }}>{item}</span>
              ))}
              {bucket.items.length > 3 && <span style={{ fontSize: 13, color: "#D0DAE6", padding: "2px 4px" }}>+{bucket.items.length - 3} more</span>}
            </div>
          </div>
        ))}
      </div>
      {selectedBucket && (
        <div style={{ margin: "12px 0 0", background: `${selectedBucket.color}08`, border: `1px solid ${selectedBucket.color}20`, borderRadius: 12, padding: "24px 28px", animation: "fadeIn 0.2s ease" }}>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 13, fontWeight: 600, letterSpacing: 1.5, textTransform: "uppercase", color: selectedBucket.color, marginBottom: 16 }}>{selectedBucket.title + " — full data inventory"}</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 8 }}>
            {selectedBucket.items.map((item, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", background: "rgba(16,34,66,0.5)", border: "1px solid rgba(148,163,184,0.08)", borderRadius: 8 }}>
                <div style={{ width: 5, height: 5, borderRadius: "50%", background: selectedBucket.color, flexShrink: 0 }} />
                <span style={{ fontSize: 16, color: "#E2EAF2" }}>{item}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
// SOLUTIONS OVERVIEW PAGE (former Glide Stack applications grid)
// ============================================================

const solutionPageIds: Record<string, string> = { titan: "titan", nova: "novaxray", xray: "novaxray", skynet: "skynet", savingsiq: "savingsiq", retentioniq: "retentioniq" };

function SolutionsOverviewPage({ onNavigate }: { onNavigate: Navigate }) {
  const [activeProject, setActiveProject] = useState<number | null>(null);
  const selectedProject = activeProject !== null ? projects[activeProject] : null;

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "48px 24px 0" }}>
      <h1 style={{ fontSize: 42, fontWeight: 700, color: "#FFFFFF", margin: "0 0 8px", lineHeight: 1.15 }}>Solutions</h1>
      <p style={{ fontSize: 17, color: "#D0DAE6", margin: "0 0 6px", maxWidth: 720, lineHeight: 1.6 }}>Oncology and multi-specialty applications built on Bolt PaaS</p>
      <p style={{ fontSize: 15, color: "#D0DAE6", margin: "0 0 48px", lineHeight: 1.5 }}>Click any application for a summary, or open its full page.</p>

      <SectionHeader label="Applications" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 4 }}>
        {projects.map((p, i) => (
          <div key={p.id} onClick={() => setActiveProject(activeProject === i ? null : i)} style={{ background: activeProject === i ? `${p.color}14` : "rgba(16,34,66,0.6)", border: `1px solid ${activeProject === i ? p.color + "40" : "rgba(148,163,184,0.12)"}`, borderRadius: 12, padding: "20px 18px", cursor: "pointer", transition: "all 0.2s ease", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: p.color, opacity: activeProject === i ? 1 : 0.4 }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
              <span style={{ fontSize: 17, fontWeight: 700, color: p.color }}>{p.name}</span>
              <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, fontWeight: 600, color: p.statusColor, background: `${p.statusColor}15`, border: `1px solid ${p.statusColor}30`, borderRadius: 4, padding: "2px 7px", letterSpacing: 0.5, whiteSpace: "nowrap" }}>{p.status}</span>
            </div>
            <div style={{ fontSize: 15, color: "#D0DAE6" }}>{p.tagline}</div>
          </div>
        ))}
      </div>

      {selectedProject && (
        <div style={{ margin: "12px 0 0", background: `${selectedProject.color}08`, border: `1px solid ${selectedProject.color}20`, borderRadius: 12, padding: "28px 28px 24px", animation: "fadeIn 0.2s ease" }}>
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 13, fontWeight: 600, letterSpacing: 1.5, textTransform: "uppercase", color: selectedProject.color, marginBottom: 6 }}>Project overview</div>
            <p style={{ fontSize: 17, color: "#E2EAF2", margin: 0, lineHeight: 1.65 }}>{selectedProject.description}</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
            <div style={{ background: "rgba(16,34,66,0.5)", border: "1px solid rgba(148,163,184,0.08)", borderRadius: 10, padding: 20 }}>
              <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: 1.5, textTransform: "uppercase", color: "#D0DAE6", marginBottom: 14 }}>Capabilities</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                {selectedProject.capabilities.map((c, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                    <div style={{ width: 5, height: 5, borderRadius: "50%", background: selectedProject.color, marginTop: 7, flexShrink: 0 }} />
                    <span style={{ fontSize: 16, color: "#E2EAF2", lineHeight: 1.5 }}>{c}</span>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ background: "rgba(16,34,66,0.5)", border: "1px solid rgba(148,163,184,0.08)", borderRadius: 10, padding: 20, flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: 1.5, textTransform: "uppercase", color: "#D0DAE6", marginBottom: 12 }}>Data inputs</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {selectedProject.dataInputs.map((d, i) => (<span key={i} style={{ fontSize: 14, color: "#D0DAE6", background: "rgba(148,163,184,0.08)", border: "1px solid rgba(148,163,184,0.15)", borderRadius: 6, padding: "4px 10px" }}>{d}</span>))}
                </div>
              </div>
              <div style={{ background: "rgba(16,34,66,0.5)", border: "1px solid rgba(148,163,184,0.08)", borderRadius: 10, padding: 20, flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: 1.5, textTransform: "uppercase", color: "#D0DAE6", marginBottom: 12 }}>Intelligence used</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {selectedProject.intelligenceUsed.map((d, i) => (<span key={i} style={{ fontSize: 14, color: selectedProject.color, background: `${selectedProject.color}12`, border: `1px solid ${selectedProject.color}25`, borderRadius: 6, padding: "4px 10px" }}>{d}</span>))}
                </div>
              </div>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
            <span style={{ fontSize: 15, color: "#E2EAF2", lineHeight: 1.6, flex: 1, minWidth: 280 }}>{selectedProject.impact}</span>
            {solutionPageIds[selectedProject.id] && <CrossLink label={"Open " + selectedProject.name} target={solutionPageIds[selectedProject.id]} onNavigate={onNavigate} color={selectedProject.color} />}
          </div>
        </div>
      )}

      <div style={{ marginTop: 32, display: "flex", gap: 12, flexWrap: "wrap" }}>
        <CrossLink label="Built with Bolt Build" target="bolt" onNavigate={onNavigate} color={BOLT_COLOR} />
        <CrossLink label="Powered by Bolt Data" target="dataplatform" onNavigate={onNavigate} color="#10B981" />
      </div>
      <div style={{ height: 64 }} />
    </div>
  );
}

// ============================================================
// TITAN DATA
// ============================================================

const titanStages = [
  { id: "surveillance", stage: "Surveillance", nickname: "The 24/7 Guardian", color: "#3B82F6", desc: "Continuous, automated monitoring of payer policies for specific oncology drugs and biosimilars, around the clock." },
  { id: "acquisition", stage: "Acquisition", nickname: "Instant Answers", color: "#8B5CF6", desc: "AI reads messy policy documents and extracts the updates that matter, without the manual digging." },
  { id: "synthesis", stage: "Synthesis", nickname: "Noise into Knowledge", color: "#EC4899", desc: "Structures complex rules, identifying preferred drugs and step therapy requirements automatically." },
  { id: "governance", stage: "Governance", nickname: "Audit-Ready", color: "#F59E0B", desc: "Every policy is verified and traceable, so practices act on accurate, current coverage information." },
  { id: "execution", stage: "Execution", nickname: "At Your Fingertips", color: "#10B981", desc: "Delivered through a clean user interface and a real-time API, ending the quarterly grind." },
];

const titanBeforeAfter = [
  { dimension: "Monitoring", before: "Policies checked once a quarter; mid-quarter changes missed", after: "Continuous 24/7 surveillance of drugs and biosimilars" },
  { dimension: "Finding updates", before: "Hours spent digging through messy documents", after: "AI reads and extracts policy updates instantly" },
  { dimension: "Data freshness", before: "Often out of date by the time it was compiled", after: "Rules structured automatically: preferred drugs, step therapy" },
  { dimension: "Confidence", before: "Treatment decisions made hoping policies hadn’t shifted", after: "Verified, audit-ready policy information" },
  { dimension: "Sharing", before: "Slow, fragmented hand-offs between teams", after: "Clean UI plus a real-time API" },
];

// ============================================================
// TITAN PAGE
// ============================================================

// (TitanPage moved to the modern solution pages below)

// ============================================================
// AI FUTURES DATA
// ============================================================

const eras = [
  { id: 1, years: "2022\u20132023", title: "The Chat Revolution", tagline: "AI goes mainstream overnight", color: "#3B82F6", icon: "\uD83D\uDCAC", summary: "ChatGPT launched November 30, 2022 and reached 100 million users in two months \u2014 the fastest-growing consumer application in history. For most people, this was their first interaction with a large language model.", capabilities: ["Natural language Q&A and conversation", "Essay writing, summarization, translation", "Simple code generation and explanation", "Brainstorming and creative ideation"], limitations: ["Frequent hallucination \u2014 confidently wrong answers", "No internet access or real-time information", "Text-only \u2014 couldn\u2019t process images or documents", "Short context windows (~8K tokens, a few pages)"], milestones: [{ date: "Nov 2022", event: "ChatGPT launches (GPT-3.5)", highlight: true }, { date: "Feb 2023", event: "Microsoft integrates GPT into Bing", highlight: false }, { date: "Mar 2023", event: "GPT-4 releases \u2014 major reasoning leap", highlight: true }, { date: "Mar 2023", event: "Anthropic launches Claude 1", highlight: false }, { date: "Mar 2023", event: "Google launches Bard", highlight: false }, { date: "Jul 2023", event: "Meta releases Llama 2 (open source)", highlight: true }, { date: "Nov 2023", event: "OpenAI launches custom GPTs", highlight: false }], enterprise: "Most adoption was experimental \u2014 individuals trying ChatGPT for emails and brainstorming. No organizational AI strategy existed yet. This was the \u2018try it and see\u2019 era." },
  { id: 2, years: "2024", title: "Reasoning & Multimodal AI", tagline: "AI learns to think and see", color: "#8B5CF6", icon: "\uD83E\uDDE0", summary: "2024 was the year AI models learned to reason step-by-step, process images and documents, and follow complex multi-step instructions. Context windows expanded from pages to entire books.", capabilities: ["Chain-of-thought reasoning on complex problems", "Image, PDF, and document analysis", "1M+ token context windows (entire codebases)", "Computer use \u2014 AI controlling screen interfaces"], limitations: ["Reasoning models were slow and expensive", "Computer use was experimental and error-prone", "Still primarily a Q&A tool, not an action-taker", "Enterprise integration remained difficult"], milestones: [{ date: "Feb 2024", event: "Gemini 1.5 Pro \u2014 1M token context window", highlight: true }, { date: "Mar 2024", event: "Claude 3 launches (Opus, Sonnet, Haiku)", highlight: false }, { date: "May 2024", event: "GPT-4o \u2014 text, image, audio, video in one model", highlight: false }, { date: "Jun 2024", event: "Claude 3.5 Sonnet \u2014 cheaper beats bigger", highlight: true }, { date: "Sep 2024", event: "OpenAI o1 \u2014 first dedicated reasoning model", highlight: true }, { date: "Oct 2024", event: "Claude 3.5 Sonnet v2 with Computer Use", highlight: false }, { date: "Dec 2024", event: "Gemini 2.0 Flash with agentic features", highlight: false }], enterprise: "Organizations moved from experimentation to pilot programs. AI could now process documents and reason through complex workflows \u2014 making it relevant for healthcare, finance, and legal applications." },
  { id: 3, years: "2025", title: "The Coding Assistant Wave", tagline: "AI starts building things", color: "#EC4899", icon: "\u26A1", summary: "AI transitioned from answering questions about code to actually writing, testing, and deploying it. Claude Code and Codex turned natural language into functional software. \u2018Vibe coding\u2019 entered the vocabulary.", capabilities: ["Full-file code generation from natural language", "Terminal-native agents that read, write, test, and commit code", "End-to-end project creation and deployment", "Multi-step debugging and refactoring"], limitations: ["Still single-agent \u2014 one AI doing everything", "Complex integrations required significant human guidance", "Production quality varied \u2014 good for prototypes, risky for critical systems", "Non-developers still largely excluded from building"], milestones: [{ date: "Feb 2025", event: "Claude Code launches (research preview)", highlight: true }, { date: "Feb 2025", event: "Claude 3.7 Sonnet \u2014 extended thinking", highlight: false }, { date: "May 2025", event: "Claude 4 launches \u2014 professional-grade coding", highlight: true }, { date: "May 2025", event: "OpenAI Codex launches as cloud coding agent", highlight: true }, { date: "Aug 2025", event: "GPT-5 launches \u2014 unified reasoning + intelligence", highlight: false }, { date: "Oct 2025", event: "Claude Sonnet 4.5 \u2014 best cost-to-performance ratio", highlight: false }, { date: "Nov 2025", event: "Claude Code hits $1B annualized revenue", highlight: false }, { date: "Nov 2025", event: "Claude Opus 4.5 \u2014 reclaims coding benchmark lead", highlight: false }, { date: "Dec 2025", event: "GPT-5.2 launches \u2014 400K context, three modes", highlight: false }], enterprise: "The developer workflow fundamentally shifted. Plan with AI \u2192 generate with a coding agent \u2192 review \u2192 deploy. People who couldn\u2019t code were building functional applications. AI became a building tool, not just a writing assistant." },
  { id: 4, years: "2026", title: "The Orchestration Era", tagline: "From writing code to directing AI teams", color: "#F59E0B", icon: "\uD83C\uDFAF", summary: "The current era. Practitioners no longer write code \u2014 they orchestrate AI systems. Multiple specialized agents coordinate on projects. The role evolved from \u2018developer\u2019 to \u2018AI director.\u2019", capabilities: ["Multi-agent teams dividing and coordinating work", "Planning engines + build engines as separate roles", "Non-developers building production software via Cowork", "MCP connecting AI to databases, payments, APIs, and enterprise systems"], limitations: ["Multi-agent coordination can fail on complex dependencies", "Autonomous agents in regulated environments require governance", "Costs scale with complexity \u2014 multi-agent runs aren\u2019t cheap", "Organizational readiness still lags tool capabilities"], milestones: [{ date: "Jan 2026", event: "Claude Cowork launches \u2014 GUI agent for non-developers", highlight: true }, { date: "Jan 2026", event: "GPT-5.2-Codex \u2014 agentic coding with context compaction", highlight: false }, { date: "Feb 2026", event: "Claude Opus 4.6 \u2014 1M context, Agent Teams", highlight: true }, { date: "Feb 2026", event: "Claude Sonnet 4.6 \u2014 matches prior Opus at \u00BC cost", highlight: false }, { date: "Feb 2026", event: "Codex desktop app \u2014 multi-agent management", highlight: false }, { date: "Mar 2026", event: "GPT-5.4 launches \u2014 Codex surpasses 2M weekly users", highlight: true }, { date: "Mar 2026", event: "Claude Agent SDK \u2014 build production agents as a library", highlight: false }, { date: "Mar 2026", event: "MCP ecosystem matures \u2014 connects AI to everything", highlight: false }], enterprise: "The competitive advantage is no longer access to better AI \u2014 everyone has frontier models. It\u2019s how fast an organization adopts AI into workflows. Data quality is the bottleneck, not model quality. McKesson\u2019s data moat (Ontada, Compile, distribution) is the differentiator." },
];

const stats = [
  { label: "Enterprise AI Adoption", values: ["~55%", "~72%", "~88%", "90%+"] },
  { label: "Max Context Window", values: ["32K tokens", "1M tokens", "1M tokens", "1M+ (GA)"] },
  { label: "AI Equity Investment", values: ["~$50B", "~$95B", "$124B+", "Growing"] },
  { label: "Agentic AI Jobs", values: ["Negligible", "Emerging", "985% YoY growth", "Mainstream"] },
];

const levels = [
  { level: 1, title: "AI User", subtitle: "Effective Prompting & Interpretation", analogy: "Knows how to drive the car", color: "#3B82F6", description: "Can interact with conversational AI models to get useful results. Understands basic prompting principles and can iterate to improve output quality.", competencies: ["Crafts clear, specific prompts that produce actionable results", "Iterates on prompts \u2014 refines based on output quality", "Recognizes when AI output is wrong or hallucinated", "Uses AI for writing, summarization, research, and brainstorming", "Understands basic limitations and knowledge cutoffs", "Familiar with at least one major AI platform"], interview: [{ type: "Prompt Refinement", desc: "Give a vague prompt and ask them to improve it" }, { type: "Output Evaluation", desc: "Show an AI response with subtle errors \u2014 can they spot them?" }, { type: "Use Case ID", desc: "Describe 3 ways they\u2019d use AI in their current role" }] },
  { level: 2, title: "AI Project Designer", subtitle: "Context Engineering & Persona Design", analogy: "Plans the route and configures the GPS", color: "#8B5CF6", description: "Structures AI projects within platforms like Claude Projects or ChatGPT. Designs persistent context \u2014 instructions, personas, and reference materials \u2014 that shape AI behavior across an entire body of work.", competencies: ["Creates projects with custom instructions and knowledge files", "Writes system-level instructions defining tone, scope, and constraints", "Designs persona-based approaches (PM, developer, QA, domain expert)", "Curates and uploads reference documents for domain context", "Uses conversation starters and templates for team workflows", "Fluent in markdown formatting for AI instructions"], interview: [{ type: "Project Design", desc: "Set up an AI assistant for the sales team \u2014 walk through it" }, { type: "Persona Creation", desc: "What personas for a revenue cycle optimization project?" }, { type: "Instruction Writing", desc: "Write system instructions for a Claude Project scenario" }] },
  { level: 3, title: "AI Builder", subtitle: "Prototypes & Simple Applications", analogy: "Builds a go-kart using AI-powered tools", color: "#EC4899", description: "Uses AI coding tools to generate functional websites, components, and straightforward applications. Can take an idea from concept to working prototype using AI-assisted development.", competencies: ["Uses Claude Code, Codex, or Cursor to generate working code", "Builds websites, landing pages, and simple interactive apps", "Uses AI as a planning engine for requirements and task breakdowns", "Deploys simple projects via GitHub and Vercel", "Creates and modifies basic database schemas with AI help", "Can read and evaluate AI-generated code for obvious errors"], interview: [{ type: "Build Walkthrough", desc: "Describe something you\u2019ve built with AI coding tools" }, { type: "Code Review", desc: "Identify a bug in AI-generated code and describe a fix" }, { type: "Tool Selection", desc: "What tools to build a simple internal task tracker?" }] },
  { level: 4, title: "AI Developer", subtitle: "Full-Stack Production Systems", analogy: "Builds and ships a production vehicle with all systems connected", color: "#F59E0B", description: "Orchestrates full-stack, production-grade applications using AI-assisted development. Manages complex integrations \u2014 authentication, payments, messaging \u2014 across multi-service architectures.", competencies: ["Architects multi-service apps: frontend, backend, database, deployment", "Integrates OAuth, Stripe, Twilio, analytics, and external APIs", "Connects AI to tools and data sources via MCP", "Designs relational schemas with RLS, triggers, and migrations", "Manages environments, secrets, and production safeguards", "Orchestrates agentic workflows with human-in-the-loop patterns"], interview: [{ type: "Architecture Design", desc: "Design a patient portal with scheduling, messaging, and insurance verification" }, { type: "Integration Scenario", desc: "Add Stripe billing to an existing Next.js + Supabase app" }, { type: "Debugging", desc: "Stripe webhooks aren\u2019t updating Supabase \u2014 diagnose it" }] },
  { level: 5, title: "AI Architect", subtitle: "LLM Customization & System Design", analogy: "Designs and modifies the engine itself", color: "#EF4444", description: "Works directly with LLM internals \u2014 fine-tuning models, customizing training data, designing multi-model systems, and building novel agentic architectures. Extends, adapts, and creates AI tools.", competencies: ["Fine-tunes LLMs on proprietary or domain-specific datasets", "Designs training data pipelines: collection, cleaning, labeling", "Understands transformer internals, attention, tokenization", "Builds custom agentic reasoning and decision-making systems", "Implements RAG pipelines with custom embedding strategies", "Manages model deployment: optimization, cost, scaling, monitoring"], interview: [{ type: "System Design", desc: "Design an AI system for automated claims adjudication" }, { type: "Fine-tuning", desc: "When to fine-tune vs. RAG vs. prompt engineering?" }, { type: "Multi-Agent", desc: "Design a multi-agent system for drug distribution logistics" }] },
];

const roleMapping = [
  { role: "Business analyst, operations, clinical, sales", levels: "2\u20133", bar: 2.5 },
  { role: "Product manager, project manager, team lead", levels: "3\u20134", bar: 3.5 },
  { role: "Software developer, data analyst, IT", levels: "3\u20135", bar: 4 },
  { role: "AI/ML engineer, platform architect", levels: "4\u20135", bar: 4.5 },
  { role: "Executive, VP, director", levels: "2\u20133", bar: 2.5 },
];

// ============================================================
// TIMELINE PAGE
// ============================================================

// (TimelinePage moved to the modern Roadmap / AI Literacy pages)

// ============================================================
// COMPUTE GROWTH CHART
// ============================================================

// (ComputeGrowthChart moved to the modern Roadmap / AI Literacy pages)

// ============================================================
// SDLC VELOCITY CHART
// ============================================================

const velocityData = [
  { era: "Pre-AI baseline", period: "Before 2023", multiplier: 1, color: "#B8C8DA", projected: false, description: "Traditional software development \u2014 no AI assistance in the workflow.", source: "" },
  { era: "GitHub Copilot", period: "2023", multiplier: 1.25, color: "#3B82F6", projected: false, description: "Autocomplete and single-file suggestions. Modest gains on defined tasks \u2014 developers still drive all architecture, design, and implementation decisions.", source: "GitHub (2023): Developers complete tasks 55% faster on narrow autocomplete tasks; real-world net gain more modest" },
  { era: "Early coding agents", period: "Early 2025", multiplier: 2, color: "#8B5CF6", projected: false, description: "Claude Code and Codex \u2014 multi-file generation and full feature scaffolding. AI begins handling implementation; human handles direction and review.", source: "McKinsey (2025): AI coding tools deliver 2\u20134\u00D7 on well-defined tasks; 2\u00D7 reflects real-world average across mixed workloads" },
  { era: "Claude 4 + extended thinking", period: "Mid 2025", multiplier: 3.5, color: "#EC4899", projected: false, description: "Architecture-level reasoning, test generation, and large-scale refactoring. AI reasons across entire codebases and proposes structural changes with minimal guidance.", source: "Anthropic (2025): Claude 4 SWE-bench \u2014 72.5% autonomous task resolution on complex software benchmarks" },
  { era: "Opus 4.6 Agent Teams", period: "Q1 2026", multiplier: 7, color: "#F59E0B", projected: false, description: "Multi-agent parallelism \u2014 specialized agents plan, build, test, and review concurrently. Human role shifts from implementation to orchestration and approval.", source: "Anthropic (2026): Agent Teams benchmark \u2014 parallel workstreams deliver ~3\u00D7 throughput vs. single-agent baseline" },
  { era: "Next-gen agents (projected)", period: "Q1 2027 est.", multiplier: 14, color: "#10B981", projected: true, description: "Projected: autonomous sprint planning, self-healing test suites, continuous deployment pipelines. Human role is outcome definition and governance.", source: "Estimated \u2014 extrapolated from Epoch AI scaling trajectory and current agent benchmark progression" },
];

// (VelocityChart moved to the modern Roadmap / AI Literacy pages)

// ============================================================
// FRAMEWORK PAGE
// ============================================================

// (FrameworkPage moved to the modern Roadmap / AI Literacy pages)

// ============================================================
// NOVA + X-RAY DATA
// ============================================================

const novaXrayProjects = [
  { id: "xray", name: "X-Ray", tagline: "Customer-facing drug pricing transparency", color: "#3B82F6", status: "Pilot", statusColor: "#8B5CF6", description: "Customer-facing solution that delivers full drug pricing transparency and net cost recovery visibility to practices. Shows the complete cost walk from WAC through discounts and rebates to net price, then layers in reimbursement to reveal per-drug NCR. Built on the same shared data infrastructure as Nova.", capabilities: ["WAC-to-net-price cost walk per drug", "Net cost recovery (NCR) calculation", "Reimbursement vs. net price comparison", "Real-time rebate feed integration", "Customer-facing and field rep views", "Designed for practice-level conversations"], dataInputs: ["Distribution Pricing & Rebates", "GPO Rebates"], intelligenceUsed: ["Machine Learning", "AI Prompting Tools", "Agents"], impact: "Gives practices and field reps full visibility into drug economics \u2014 pricing transparency that drives competitive market response and enables data-driven drug decisions at the point of care." },
  { id: "nova", name: "Nova 2.0", tagline: "Internal pricing intelligence engine \u2014 $6\u201312M identified upside", color: "#10B981", status: "Pilot", statusColor: "#8B5CF6", description: "Replaces the Excel-based pricing model end-to-end. Automates buy/sell economics across WAC, contract price, VCD, FFS, GPO admin fees, and OIDs. Phase 1 (competitive bid comparison) is live. Phase 3 adds AI deal recommendations. Phase 4 deploys small-account autonomy and field enablement.", capabilities: ["System of record for pricing \u2014 replaces Excel", "Automated buy/sell economics (WAC, VCD, FFS, OIDs)", "Real-time what-if scenario modeling", "SOX-compliant approval workflows", "Drug-level and account-level P&L", "AI deal recommendations (Phase 3)", "LLM pricing guidance chat (Phase 3)"], dataInputs: ["Distribution Pricing & Rebates", "GPO Rebates", "Customer & Account Data"], intelligenceUsed: ["Machine Learning", "AI Prompting Tools"], impact: "$6\u201312M upside through improved pricing efficiency. Compresses analyst time per deal and systematically protects margin on every renewal." },
];

const phases = [
  { id: 1, label: "Phase 1", title: "Competitive Bid Comparison", status: "Complete", statusColor: "#10B981", color: "#3B82F6", summary: "Live tool for comparing competitive bids across accounts. The foundation that proved the pricing automation concept.", highlights: ["Competitive bid comparison tool is live and in use", "Validated the data model and user workflow", "Established the engineering pattern for subsequent phases"] },
  { id: 2, label: "Phase 2", title: "Shared Data Plumbing (X-Ray)", status: "In progress", statusColor: "#F59E0B", color: "#3B82F6", summary: "Standing up the unified economics layer via X-Ray. Engineering capacity is dedicated here to land a workable POC. This becomes Nova 2.0\u2019s pricing-engine backbone.", highlights: ["Net price / cost recovery dashboard in active build", "Definitions + data discovery completed", "Pricing model fully decomposed", "GVI rebate feed integration in progress", "POC target: dashboard + economics waterfall in ~2 weeks"] },
  { id: 3, label: "Phase 3", title: "Guided Deal Intelligence", status: "Planned", statusColor: "#A8B8CC", color: "#8B5CF6", summary: "Activating the data foundation Phase 2 built. A pricing engine that learns, recommends, and scales \u2014 compressing analyst time per deal and protecting margin on every renewal.", highlights: ["AI-generated pricing recommendations by product and account", "LLM conversational pricing guidance grounded in live P&L", "Multi-scenario generation \u2014 compare 2\u20133 deal structures side-by-side", "Win/loss learning loops that improve the model with every deal cycle", "Optimization logic anchored to deterministic output \u2014 no black box"] },
  { id: 4, label: "Phase 4", title: "Scaling the Platform", status: "Future", statusColor: "#A8B8CC", color: "#EC4899", summary: "Extending Nova from an internal pricing engine to an enterprise-grade platform \u2014 deploying intelligence to field teams, enabling small-account self-service, and unlocking M&A deal modeling.", highlights: ["Small account autonomy: pricing rules by specialty and risk tier eliminate routine escalations", "Field enablement: reps run live pricing conversations without a laptop", "M&A floor analysis: automated profitability floor for acquisition targets", "LLM analyst intelligence: Nova evolves from pricing engine to pricing strategist", "Institutional pricing knowledge becomes a durable, scalable org asset"] },
];

const novaXrayIntelligence = [
  { id: "ml", title: "Machine Learning", subtitle: "Pattern recognition", color: "#8B5CF6", capabilities: ["Predictive pricing models", "Win / loss signal learning", "Margin forecasting", "Anomaly detection on deal economics", "Learning loops on deal outcomes"], usedBy: ["Nova 2.0", "X-Ray"] },
  { id: "prompting", title: "AI Prompting Tools", subtitle: "LLM interfaces", color: "#3B82F6", capabilities: ["Natural language to SQL", "Conversational Q&A on live P&L data", "Explainable, grounded pricing answers", "Document extraction & synthesis", "Pricing guidance chat"], usedBy: ["Nova 2.0", "X-Ray"] },
  { id: "agents", title: "Agents", subtitle: "Automated workflows", color: "#F59E0B", capabilities: ["Deal orchestration pipelines", "Multi-step data acquisition", "Scheduled monitoring & alerting", "Approval workflow automation", "Rebate feed ingestion"], usedBy: ["Nova 2.0", "X-Ray"] },
];

const novaXrayData = [
  { id: "pricing", title: "Distribution Pricing & Rebates", color: "#EC4899", items: ["WAC \u2014 wholesale acquisition cost", "Contract price", "OID discounts", "FFS distribution fees", "Buy-side rebates", "Net cost recovery", "Margin waterfall"] },
  { id: "gpo", title: "GPO Rebates", color: "#F59E0B", items: ["Manufacturer rebates", "Tier qualification logic", "GPO admin fees", "Rebate tier thresholds", "Contract compliance", "GVI rebate feeds", "Back-end economics"] },
  { id: "account", title: "Customer & Account Data", color: "#A78BFA", items: ["Practice demographics", "Account tier & segment", "Contract history", "Renewal dates & terms", "GPO affiliation", "Field rep assignments", "Retention risk signals"] },
];

// ============================================================
// NOVA + X-RAY PAGE
// ============================================================

// (NovaXrayPage moved to the modern solution pages below)

// ============================================================
// MERIDIAN DATA
// ============================================================

const meridianPages = [
  { id: "map", name: "Market Map", color: "#3B82F6", description: "Choropleth heatmap across ~2,500 scored ZIP codes. Drill down by ZIP or county, toggle provider overlays, drive-time isochrones, and patient origin heatmaps. The primary decision surface for expansion strategy.", highlights: ["4-domain composite score visualization", "ZIP and county drill-down", "Provider overlay with specialty filters", "Drive-time isochrone rings", "Patient origin heatmaps", "Development pipeline annotations"] },
  { id: "providers", name: "Providers", color: "#8B5CF6", description: "Provider analytics across ~4,500+ oncology physicians and NPs/PAs. Specialty distribution, workforce gap scatter plots, county-level breakdown, and full roster export.", highlights: ["~4,500+ providers across 8 taxonomy groups", "Specialty distribution analysis", "Workforce gap scatter plots", "County-level breakdown", "Roster export for BD teams"] },
  { id: "intelligence", name: "Intelligence", color: "#10B981", description: "Cancer mix analysis by tumor site, payer mix analytics, and 340B competitive exposure mapping. The analytical layer that informs where demand meets financial viability.", highlights: ["Cancer incidence by tumor type", "Payer mix quality scoring", "340B covered entity proximity", "Medicare Advantage penetration", "Revenue-per-unit estimation"] },
  { id: "acquisitions", name: "Acquisitions", color: "#F59E0B", description: "Practice acquisition assessment module. Enter target practice locations, auto-define catchment areas, get an aggregated score roll-up with an Acquire / Investigate / Pass recommendation. Replaces the pre-LOI diligence workflow.", highlights: ["Enter target locations \u2192 auto-catchment definition", "Aggregated strategic fit scoring", "Acquire / Investigate / Pass recommendation", "Provider profiling and competitive landscape", "Replaces weeks of BD legwork"] },
  { id: "consolidation", name: "Consolidation", color: "#EC4899", description: "Facility consolidation modeling. Define source sites and a proposed hub, model combined volume, run capacity planning, and generate breakeven analysis.", highlights: ["Source sites \u2192 proposed hub modeling", "Combined volume projection", "Capacity planning and chair utilization", "Breakeven analysis", "Net-new vs. redistributed volume"] },
  { id: "reports", name: "Reports", color: "#06B6D4", description: "AI-generated market reports with 14 conditional sections, produced in ~30 seconds. Natural language query bar \u2014 ask Meridian anything about a market and get a direct, sourced answer.", highlights: ["14-section AI market reports in ~30 seconds", "Natural language query (\u201CAsk Meridian\u201D)", "Acquisition opportunity reports", "Full methodology transparency", "Excel export for board presentations"] },
  { id: "settings", name: "Settings", color: "#B8C8DA", description: "Scoring weight configuration and scenario management. Adjust domain weights, save scenarios, and compare expansion strategies side-by-side.", highlights: ["Configurable domain weights", "Scenario save and compare", "Quarterly recalibration support", "5-year pro forma projections", "Service line toggle (Med Onc / Rad Onc)"] },
];

const meridianScoring = [
  { domain: "Demand Signal", weight: "35%", direction: "Higher = more demand", color: "#3B82F6", inputs: "Population 55+, cancer incidence by tumor type, 5-year growth" },
  { domain: "Access Gap", weight: "30%", direction: "Higher = worse access (opportunity)", color: "#F59E0B", inputs: "Drive-time to own-network + any-oncology, chair utilization" },
  { domain: "Competitive Density", weight: "20%", direction: "Lower = more opportunity (inverted)", color: "#EC4899", inputs: "Oncologist FTEs/100K, facility count, 340B proximity" },
  { domain: "Financial Viability", weight: "15%", direction: "Higher = better economics", color: "#10B981", inputs: "Payer mix quality, revenue per unit, real estate proxy" },
];

const meridianData = [
  { id: "census", title: "Census ACS (5-yr)", color: "#3B82F6", refresh: "Annual", items: ["Population pyramid", "Income distribution", "Insurance coverage", "Population growth projections"] },
  { id: "cancer", title: "NCI SEER / State Cancer Profiles", color: "#EF4444", refresh: "Annual", items: ["Cancer incidence by tumor site", "Age-adjusted rates", "FL-specific FCDS supplement", "Tumor type distribution"] },
  { id: "providers", title: "NPPES Provider Registry", color: "#8B5CF6", refresh: "Monthly", items: ["~4,500+ oncology providers", "8 taxonomy codes", "Practice locations", "Specialty classification"] },
  { id: "facilities", title: "CMS Provider of Services", color: "#F59E0B", refresh: "Quarterly", items: ["Facility registry", "Facility type and bed count", "Service capabilities", "Geographic distribution"] },
  { id: "340b", title: "340B OPAIS (HRSA)", color: "#EC4899", refresh: "Quarterly", items: ["Covered entity database", "Competitive proximity input", "Contract pharmacy locations", "Entity classification"] },
  { id: "medicare", title: "CMS Medicare / Claims", color: "#10B981", refresh: "Monthly / Quarterly", items: ["MA penetration by county/ZIP", "FFS procedure volumes", "J-code utilization", "Revenue benchmarks"] },
  { id: "geo", title: "Census TIGER + OSRM", color: "#06B6D4", refresh: "Monthly", items: ["ZIP/ZCTA boundary polygons", "County boundaries", "Drive-time matrix (2.16M+ rows)", "Road network routing"] },
];

const meridianIntelligence = [
  { id: "spatial", title: "PostGIS Spatial Analysis", subtitle: "Geographic computation", color: "#3B82F6", capabilities: ["ST_DWithin / ST_Intersects queries", "Centroid-based drive-time modeling", "Catchment area definition", "Provider density calculations", "Isochrone generation"] },
  { id: "claude", title: "Claude API (Sonnet)", subtitle: "AI generation & NL query", color: "#8B5CF6", capabilities: ["14-section market report generation", "Natural language query engine", "Acquisition opportunity reports", "Conditional section logic", "Sourced, explainable answers"] },
  { id: "osrm", title: "OSRM Routing Engine", subtitle: "Drive-time computation", color: "#10B981", capabilities: ["Self-hosted per-state OSM extracts", "Real road network routing", "2.16M+ drive-time matrix rows", "Multi-state coverage", "Not straight-line \u2014 actual roads"] },
  { id: "gravity", title: "Gravity & Scoring Models", subtitle: "Optimization logic", color: "#F59E0B", capabilities: ["Cannibalization estimation", "Net-new vs. redistributed volume", "JSONB config-driven scoring", "Dual service line profiles", "Configurable weight engine"] },
];

// ============================================================
// MERIDIAN PAGE
// ============================================================

// (MeridianPage moved to the modern solution pages below)

// ============================================================
// SKYNET DATA
// ============================================================

const skynetSections = [
  { id: "overview", label: "Distribution Overview", color: "#3B82F6", description: "Quarterly performance KPIs, purchase volume trajectory, portfolio distribution by therapeutic area, service excellence metrics, and policy & market intelligence from Titan." },
  { id: "clinic", label: "Clinic", color: "#8B5CF6", description: "Total IV drug spend and NCR trends by quarter, top 10 infusion drugs by spend with QoQ change, and CMS ASP pricing file references for reimbursement benchmarking." },
  { id: "mid", label: "MID", color: "#10B981", description: "Medically Integrated Dispensing analytics \u2014 month-over-month and YoY Rx dispenses, gross revenue, gross margin, top 15 drug profitability (revenue vs. NCR), and provider-level performance breakdowns." },
  { id: "biosimilars", label: "Biosimilars", color: "#06B6D4", description: "12-month biosimilar adoption trend against 95% target, drug mix by therapeutic category with rebate tracking, and savings opportunities across 7 drug classes with adoption trajectory." },
  { id: "inventory", label: "Inventory", color: "#EC4899", description: "Days inventory on hand vs. Lynx practice averages and aspirational benchmarks, non-billable waste tracking per provider with recommended levels, and recoverable billing error identification." },
  { id: "gpo", label: "GPO", color: "#F59E0B", description: "Active GPO memberships (Onmark Oncology, Onmark United, State Societies, CHOC, Health System GPO, PACT Monarch), $5.8M+ savings overview, key rebate drivers and detractors, and GPO benefits summary." },
  { id: "insights", label: "Practice Insights", color: "#A78BFA", description: "AI-generated practice-level insights surfaced from cross-section analysis, recommended actions with opportunity sizing, and collaborative site visit tracking and summaries." },
  { id: "value", label: "Value Delivered", color: "#EF4444", description: "Aggregated McKesson partnership value \u2014 total savings across rebates and discounts, service delivery metrics, technology adoption tracking, and quarterly ROI summary across all QBR dimensions." },
];

const skynetKPIs = [
  { label: "Revenue Growth", value: "+12.8%", sub: "vs. last quarter", color: "#10B981" },
  { label: "GPO Benefits", value: "$58.2K", sub: "this quarter", color: "#F59E0B" },
  { label: "On-Time Deliveries", value: "97.2%", sub: "2,847 total deliveries", color: "#3B82F6" },
  { label: "Site Visits", value: "12", sub: "this quarter", color: "#8B5CF6" },
];

const skynetTopDrugs = [
  { rank: 1, name: "Keytruda", type: "IV", category: "Immunotherapy", spend: "$542,800", units: 218, change: "+15%" },
  { rank: 2, name: "Darzalex IV", type: "IV", category: "Immunotherapy", spend: "$428,500", units: 187, change: "+8%" },
  { rank: 3, name: "Revlimid", type: "MID", category: "Immunomodulator", spend: "$386,400", units: 142, change: "+5%" },
  { rank: 4, name: "Opdivo", type: "IV", category: "Immunotherapy", spend: "$295,800", units: 124, change: "+6%" },
  { rank: 5, name: "Neulasta", type: "MID", category: "Supportive Care", spend: "$268,900", units: 432, change: "+12%" },
  { rank: 6, name: "Ibrance", type: "MID", category: "CDK4/6 Inhibitor", spend: "$234,600", units: 98, change: "+9%" },
  { rank: 7, name: "Zarxio", type: "MID", category: "Biosimilar GCSF", spend: "$198,200", units: 624, change: "+18%" },
  { rank: 8, name: "Injectafer", type: "IV", category: "Iron Therapy", spend: "$186,400", units: 312, change: "+22%" },
  { rank: 9, name: "Imfinzi", type: "IV", category: "Immunotherapy", spend: "$164,500", units: 89, change: "+18%" },
  { rank: 10, name: "Zytiga", type: "MID", category: "Hormone Therapy", spend: "$152,300", units: 164, change: "-2%" },
];

const skynetPortfolio = [
  { area: "Oncology \u2014 Infusion", pct: 45, value: "$381.1K", color: "#3B82F6" },
  { area: "Oncology \u2014 Oral", pct: 30, value: "$254.1K", color: "#8B5CF6" },
  { area: "Rheumatology", pct: 25, value: "$211.8K", color: "#A8B8CC" },
];

const skynetGPO = [
  { category: "All Purchase Discounts", value: "$4.73M+", prior: "$4.71M+" },
  { category: "Performance Rebates", value: "$858K+", prior: "$912K" },
  { category: "All Purchase Rebates", value: "$209K+", prior: "$180K+" },
  { category: "Performance Discounts", value: "$59K+", prior: "$105K+" },
];

const skynetDataSources = [
  { name: "Distribution Purchases", color: "#3B82F6", desc: "McKesson invoice and shipment data \u2014 drug-level purchase history, order patterns, delivery performance", refresh: "Daily" },
  { name: "GPO Rebate Feeds", color: "#F59E0B", desc: "Onmark, GVI, and manufacturer rebate files \u2014 performance rebates, purchase rebates, tier qualification", refresh: "Monthly" },
  { name: "MID Claims Data", color: "#10B981", desc: "Practice-level dispensing economics \u2014 Rx volume, gross revenue, gross margin, per-provider performance", refresh: "Monthly" },
  { name: "Biosimilar Programs", color: "#06B6D4", desc: "Adoption rates by drug class, payer preference signals, compliance tracking against contractual targets", refresh: "Weekly" },
  { name: "Lynx Inventory", color: "#EC4899", desc: "On-hand levels, lot tracking, days inventory on hand, non-billable waste, expiry management", refresh: "Daily" },
  { name: "Payer Policies (Titan)", color: "#A78BFA", desc: "Titan-powered coverage intelligence \u2014 formulary changes, step therapy updates, prior auth requirements", refresh: "Real-time" },
];

const skynetBeforeAfter = [
  { dimension: "Data collection", before: "Manual pull from 5+ dashboards", after: "Automated aggregation into unified schema" },
  { dimension: "Update frequency", before: "Quarterly snapshot", after: "Real-time, always current" },
  { dimension: "Delivery format", before: "Static PowerPoint deck", after: "Interactive customer portal" },
  { dimension: "Prep time per QBR", before: "4\u20138 hours per account", after: "< 15 minutes (review only)" },
  { dimension: "Customer interaction", before: "One-way slide presentation", after: "Two-way \u2014 ask any question via natural language" },
  { dimension: "Drill-down capability", before: "Fixed slides, no drill-down", after: "Click any metric to explore underlying data" },
];

// ============================================================
// SKYNET PAGE
// ============================================================

// (SkynetPage moved to the modern solution pages below)

// ============================================================
// BOLT PAAS DATA
// ============================================================

const BOLT_COLOR = "#2DD4BF";

const boltBeforeAfter = [
  { dimension: "Who builds", before: "Engineering team", after: "Certified business owners & product people" },
  { dimension: "Idea \u2192 Prototype", before: "8\u201312 weeks", after: "1\u20132 weeks" },
  { dimension: "Handoffs", before: "4+ (business \u2192 product \u2192 eng \u2192 QA)", after: "1 (builder \u2192 code review)" },
  { dimension: "Investment approval", before: "Business case required", after: "Not required for prototypes" },
  { dimension: "Domain context", before: "Lost in translation across handoffs", after: "Builder IS the domain expert" },
  { dimension: "Backlog dependency", before: "Competes for engineering capacity", after: "Independent \u2014 no queue" },
  { dimension: "Production platform", before: "Varies by team and project", after: "Standardized on Bolt (AWS)" },
];

const boltCertModules = [
  { id: "env", title: "Environment Setup", color: BOLT_COLOR, icon: "\uD83D\uDD27", skills: ["GitHub repo creation & branch strategy", "Supabase project provisioning & RLS setup", "Vercel project creation & deployment", "Claude Code installation & CLAUDE.md configuration", "Connecting GitHub \u2192 Vercel auto-deploy pipeline"] },
  { id: "build", title: "Core Build Skills", color: BOLT_COLOR, icon: "\u26A1", skills: ["Prompt engineering for code generation", "PR best practices \u2014 small, atomic, descriptive", "Database schema design & migrations", "Testing fundamentals \u2014 build verification, basic E2E", "Reading and evaluating AI-generated code"] },
  { id: "compliance", title: "Bolt Compliance", color: BOLT_COLOR, icon: "\uD83D\uDEE1", skills: ["App structure requirements for Bolt migration", "Shared auth integration patterns", "Data layer conventions & naming standards", "Security baseline \u2014 RLS policies, no secrets in code", "Code review readiness checklist"] },
  { id: "ops", title: "Operational Readiness", color: BOLT_COLOR, icon: "\uD83D\uDE80", skills: ["Environment variables & secrets management", "Error handling & logging patterns", "Performance basics \u2014 query optimization, caching", "Documentation standards for handoff", "Monitoring & alerting fundamentals"] },
];

type EngCell = "bolt" | "partner" | "shared";

const ENG_STYLES: Record<EngCell, { bg: string; text: string; label: string }> = {
  bolt: { bg: "rgba(59,130,246,0.30)", text: "#FFFFFF", label: "Bolt" },
  partner: { bg: "rgba(245,158,11,0.26)", text: "#FFFFFF", label: "Partner" },
  shared: { bg: "rgba(184,200,218,0.16)", text: "#FFFFFF", label: "Shared" },
};

const boltEngagementRoles = ["Business Owner", "Product Builder", "App Engineer", "Platform Engineer"];

const boltEngagementModels: { id: string; name: string; abbr: string; desc: string; cells: EngCell[]; examples: string[] }[] = [
  { id: "ownership", name: "Product Ownership", abbr: "", desc: "Bolt owns the product end to end, from vision to platform.", cells: ["bolt", "bolt", "bolt", "bolt"], examples: ["Lynx", "Glide RI", "RetentionIQ"] },
  { id: "paas", name: "Product as a Service", abbr: "PaaS", desc: "The business owns the product vision; Bolt builds, engineers, and runs it.", cells: ["partner", "bolt", "bolt", "bolt"], examples: ["SavingsIQ", "NOVA", PRACTICE_NAME] },
  { id: "daas", name: "Development as a Service", abbr: "DaaS", desc: "Partner and Bolt build together; Bolt engineers and runs it.", cells: ["partner", "shared", "bolt", "bolt"], examples: ["Strategy", "GPO", "Other partner apps"] },
  { id: "iaas", name: "Infrastructure as a Service", abbr: "IaaS", desc: "The partner team builds and engineers its own app; Bolt provides the platform.", cells: ["partner", "partner", "partner", "bolt"], examples: ["Generics Team"] },
];

// ============================================================
// BOLT PAAS PAGE
// ============================================================

const boltStack = [
  { id: "build", step: "Build", note: "Where certified builders work", color: "#3B82F6", items: [
    { name: "Claude Code", desc: "Terminal-native AI coding agent and the primary build tool for certified builders. Reads, writes, tests and commits code from plain-language instructions." },
    { name: "GitHub", desc: "Version control and collaboration. All builder code lives here, and every pull request triggers the review workflow." },
    { name: "PostgreSQL", desc: "Relational database with row-level security, provisioned per project with managed migrations." },
  ] },
  { id: "gate", step: "Review Gate", note: "Nothing reaches production unreviewed", color: "#F59E0B", items: [
    { name: "AI Review Agent", desc: "Automated review that scans for Bolt compliance, security issues and best-practice violations before a human looks at the code." },
    { name: "Engineer Review", desc: "A Bolt engineer reviews and approves every application before it moves to production." },
    { name: "Security Scan", desc: "Checks for secrets in code, row-level security policies and Bolt standards." },
  ] },
  { id: "run", step: "Run on Bolt", note: "McKesson's governed AWS platform", color: BOLT_COLOR, items: [
    { name: "Shared Auth", desc: "One sign-in and permission model shared by every Bolt application." },
    { name: "Monitoring", desc: "Shared logging, alerting and performance monitoring for every app on the platform." },
    { name: "Production Hosting", desc: "Approved applications run at scale on AWS with compliance guardrails built in." },
  ] },
];

const BOLT_CSS = `
@keyframes boltFlow { 0% { top: -6px; opacity: 0; } 12% { opacity: 1; } 88% { opacity: 1; } 100% { top: calc(100% - 6px); opacity: 0; } }
@keyframes boltGlow { 0%, 100% { opacity: 0.55; } 50% { opacity: 0.9; } }
@keyframes boltFloat { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
@keyframes boltRise { from { opacity: 0; transform: translateY(28px); } to { opacity: 1; transform: none; } }
@keyframes boltFlip { from { opacity: 0; transform: perspective(700px) rotateX(-90deg); } to { opacity: 1; transform: none; } }
@keyframes boltFlash { 0% { box-shadow: 0 0 0 0 rgba(45,212,191,0.75); } 100% { box-shadow: 0 0 0 28px rgba(45,212,191,0); } }
@keyframes boltPop { 0% { transform: scale(0.6); opacity: 0; } 70% { transform: scale(1.08); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
@keyframes boltBlink { 50% { opacity: 0; } }
@keyframes boltIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
@keyframes boltGrowX { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes boltPulse { 0%, 100% { opacity: 0.35; } 50% { opacity: 1; } }
.bolt-range { -webkit-appearance: none; appearance: none; background: transparent; }
.bolt-range::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 4px; height: 48px; }
.bolt-range::-moz-range-thumb { width: 4px; height: 48px; border: 0; }
@media (max-width: 720px) { .bolt-split { flex-direction: column; } .bolt-split-pane { width: 100% !important; } .bolt-split-inner { min-width: 0 !important; } .bolt-split-handle, .bolt-split-input, .bolt-split-hint { display: none !important; } }
@keyframes boltTileGlow { 0%, 22%, 100% { box-shadow: none; border-color: rgba(45,212,191,0.25); background: rgba(45,212,191,0.07); } 8% { box-shadow: 0 0 18px rgba(45,212,191,0.45); border-color: #2DD4BF; background: rgba(45,212,191,0.2); } }
@media (max-width: 760px) { .bolt-harness, .bolt-next { grid-template-columns: 1fr !important; } .bolt-harness-arrow { transform: rotate(90deg); justify-self: center; } .bolt-harness-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; } }
@keyframes dpDash { to { stroke-dashoffset: -17; } }
@keyframes dpDashRev { to { stroke-dashoffset: -20; } }
@keyframes dpSpin { to { transform: rotate(360deg); } }
@media (max-width: 760px) { .dp-hub { display: none !important; } .dp-hub-grid { display: grid !important; } .dp-reuse { grid-template-columns: 1fr !important; } .dp-reuse-gutter-wrap { display: none; } }
@keyframes siqGlow { 0%, 18%, 100% { box-shadow: none; border-color: rgba(163,230,53,0.25); } 7% { box-shadow: 0 0 18px rgba(163,230,53,0.4); border-color: #A3E635; } }
@media (max-width: 760px) { .siq-legs { grid-template-columns: 1fr !important; } }
@keyframes solGlow { 0%, 18%, 100% { box-shadow: none; } 7% { box-shadow: 0 0 18px var(--sol); border-color: var(--sol); } }
@keyframes titanScan { from { top: 0; } to { top: 100%; } }
@keyframes litDraw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes litUp { from { transform: scaleY(0.15); opacity: 0; } to { transform: none; opacity: 1; } }
@media (max-width: 760px) { .lit-3col { grid-template-columns: 1fr !important; } .lit-flow { grid-template-columns: 1fr !important; } .lit-flow-arrow { flex-direction: row !important; gap: 10px !important; padding: 2px 0; } .lit-flow-svg { transform: rotate(90deg); width: 34px; } }
@media (max-width: 760px) { .xray-grid { grid-template-columns: 1fr !important; } }
@keyframes accShrink { 0% { width: var(--acc-from); } 35% { width: var(--acc-from); } 100% { width: var(--acc-to); } }
@keyframes accRing { 0% { box-shadow: 0 0 0 0 var(--acc-ring); } 100% { box-shadow: 0 0 0 calc(30 * var(--u)) transparent; } }
@keyframes accMark { from { background-color: transparent; color: inherit; } to { background-color: var(--acc-mark); color: #FFFFFF; } }
@keyframes accSlideIn { from { left: 0; } }
@keyframes accOut { 0%, 40% { opacity: 1; transform: none; background: rgba(52,211,153,0.22); border-color: #34D399; max-height: calc(90 * var(--u)); } 85% { opacity: 0; transform: translateX(45%); max-height: calc(90 * var(--u)); } 100% { opacity: 0; transform: translateX(45%); max-height: 0; padding-top: 0; padding-bottom: 0; border-width: 0; } }
@media (prefers-reduced-motion: reduce) { .bolt-anim:not([data-eot-motion="on"] .bolt-anim) { animation: none !important; transition: none !important; } }
@media print { .bolt-pdf-link { display: none !important; } }
`;

// Print view: one 1920×1080 page per scene, colors kept, controls and demo replays hidden.
const BOLT_PRINT_CSS = `
@page { size: 1920px 1080px; margin: 0; }
html, body { margin: 0 !important; padding: 0 !important; background: #071021 !important; }
.bolt-print, .bolt-print * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.bolt-print .bolt-anim { animation: none !important; transition: none !important; }
.bolt-print [data-demo-control] { visibility: hidden !important; }
.bolt-print-page { position: relative; width: 1920px; height: 1080px; overflow: hidden; break-after: page; page-break-after: always; }
.bolt-print-page:last-of-type { break-after: auto; page-break-after: auto; }
.bolt-print-footer { position: absolute; right: 32px; bottom: 22px; font-size: 14px; line-height: 1; color: rgba(255,255,255,0.6); }
.bolt-print-toolbar { position: sticky; top: 0; z-index: 10; display: flex; align-items: center; gap: 16px; padding: 10px 24px; background: #0B1A33; border-bottom: 1px solid rgba(184,200,218,0.25); color: #D0DAE6; font-size: 15px; }
@media print { .bolt-print-toolbar { display: none !important; } }
`;

type BoltGlyph = "bolt" | "layers" | "people" | "cert" | "briefcase" | "code" | "app" | "server" | "chart" | "trend" | "target" | "box" | "shield" | "eye" | "repeat" | "check" | "list" | "link" | "commit" | "person" | "db" | "pulse" | "sliders";

const BOLT_GLYPHS: Record<BoltGlyph, string> = {
  bolt: "M13 2 4.5 13H12l-1 9 8.5-11H12l1-9Z",
  layers: "m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5m-18 4 9 5 9-5",
  people: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 10a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 7.5M22 21a7 7 0 0 0-4.5-6.5",
  cert: "M12 14a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm-3 0-1.5 7 4.5-2.5 4.5 2.5L15 14",
  briefcase: "M4 8h16v11H4V8Zm5 0V5h6v3m-11 5h16",
  code: "m8 8-4 4 4 4m8-8 4 4-4 4m-2.5-10-3 12",
  app: "M4 5h16v14H4V5Zm0 4h16M7 7h.01M9.5 7h.01",
  server: "M4 4h16v6H4V4Zm0 10h16v6H4v-6ZM7.5 7h.01M7.5 17h.01",
  chart: "M4 20h16M7 16v-5m5 5V6m5 10v-8",
  trend: "m3 17 6-6 4 4 8-8m-6 0h6v6",
  target: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-4a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0-4a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z",
  box: "m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm0 9 8-4.5M12 12v9m0-9L4 7.5",
  shield: "M12 3 5 6v6c0 4 3 7 7 9 4-2 7-5 7-9V6l-7-3Zm-3 9 2 2 4-4",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  repeat: "M4 12a8 8 0 0 1 13.7-5.7L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.7 5.7L4 15.5M4 20v-4.5h4.5",
  check: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-4-9 3 3 5-6",
  list: "M10 6h10M10 12h10M10 18h10M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2",
  link: "M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1",
  commit: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3 12h6m6 0h6",
  person: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9a7 7 0 0 1 14 0",
  db: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3Zm0 0v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
  pulse: "M3 12h4l3-8 4 16 3-8h4",
  sliders: "M4 7h10m4 0h2M4 17h4m4 0h8M16 5v4M10 15v4",
};

function BoltGlyphIcon({ kind, size = 22, color = BOLT_COLOR }: { kind: BoltGlyph; size?: number; color?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
      <path d={BOLT_GLYPHS[kind]} fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Print view of the Bolt PaaS presentation (?print=bolt-paas): renders every scene at its final state.
const PRINT_PARAM = "bolt-paas";
const EOT_PRINT_PARAM = "eot";
const RSB_PRINT_PARAM = "rsb";
// Which deck the print view was asked for. Any other value is ignored.
const printDeck = (): "bolt-paas" | "eot" | "rsb" | null => {
  if (typeof window === "undefined") return null;
  const v = new URLSearchParams(window.location.search).get("print");
  return v === PRINT_PARAM ? "bolt-paas" : v === EOT_PRINT_PARAM ? "eot" : v === RSB_PRINT_PARAM ? "rsb" : null;
};
const isPrintView = () => printDeck() !== null;
const prefersReducedMotion = () => typeof window !== "undefined" && (isPrintView() || (!!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches));

function useInViewOnce<T extends Element>(threshold = 0.25) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined" || prefersReducedMotion()) { setInView(true); return; }
    const io = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setInView(true); io.disconnect(); } }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, inView] as const;
}

function useCountUp(active: boolean, duration = 1400) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    if (!active) { setProgress(0); return; }
    if (prefersReducedMotion()) { setProgress(1); return; }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const x = Math.min(1, (now - start) / duration);
      setProgress(1 - Math.pow(1 - x, 3));
      if (x < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, duration]);
  return progress;
}

// Fades and lifts content in the first time it scrolls into view
function Reveal({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.1);
  return (
    <div ref={ref} className="bolt-anim" style={{ opacity: inView ? 1 : 0, transform: inView ? "none" : "translateY(28px)", transition: `opacity 0.7s ease ${delay}s, transform 0.7s cubic-bezier(.2,.7,.2,1) ${delay}s` }}>
      {children}
    </div>
  );
}

const srOnly: React.CSSProperties = { position: "absolute", width: 1, height: 1, padding: 0, margin: -1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap", border: 0 };

// Hero KPIs that count up when they appear
function BoltKpis({ big = false }: { big?: boolean }) {
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.2);
  const p = useCountUp(inView, 1500);
  const kpis = [
    { shown: `${Math.round(2 * p)}–${Math.round(4 * p)} weeks`, final: "2–4 weeks", label: "Idea to production", sub: "vs. ~6 months", subFinal: "vs. ~6 months", fade: false },
    { shown: `${Math.round(p)} handoff`, final: "1 handoff", label: "Builder to code review", sub: "vs. 4+ matrix teams", subFinal: "vs. 4+ matrix teams", fade: false },
    { shown: `${Math.round(9 * p)} apps`, final: "9 apps", label: "In under 6 months", sub: "Built on Bolt since April 2026", subFinal: "Built on Bolt since April 2026", fade: false },
  ];
  return (
    <div ref={ref} style={{ position: "relative", display: "grid", gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${big ? 300 : 250}px), 1fr))`, gap: big ? 18 : 12 }}>
      {kpis.map((k, i) => (
        <div key={k.label} style={{ background: "rgba(16,34,66,0.6)", border: "1px solid rgba(45,212,191,0.3)", borderRadius: 12, padding: big ? "30px 32px" : "22px 24px", boxShadow: inView ? "0 0 32px rgba(45,212,191,0.08)" : "none", transition: "box-shadow 1s ease" }}>
          <span style={srOnly}>{k.final + ". " + k.label + ". " + k.subFinal}</span>
          <p aria-hidden="true" style={{ fontSize: big ? 52 : 30, fontWeight: 700, letterSpacing: -0.6, color: BOLT_COLOR, margin: 0, lineHeight: 1.15, fontVariantNumeric: "tabular-nums", opacity: k.fade ? p : 1, transform: k.fade ? `scale(${0.85 + 0.15 * p})` : "none", transformOrigin: "left center" }}>{k.shown}</p>
          <p aria-hidden="true" style={{ color: "#FFFFFF", fontSize: big ? 22 : 17, fontWeight: 600, margin: "10px 0 3px" }}>{k.label}</p>
          <p aria-hidden="true" style={{ fontSize: big ? 19 : 16, color: "#B8C8DA", margin: 0, fontVariantNumeric: "tabular-nums" }}>{i === 0 ? k.sub : k.subFinal}</p>
        </div>
      ))}
    </div>
  );
}

const shipStations: { name: string; sub: string; icon: BoltGlyph }[] = [
  { name: "Build", sub: "Builder + Claude Code", icon: "code" },
  { name: "AI Review", sub: "Automated checks", icon: "bolt" },
  { name: "Engineer Review", sub: "Human approval", icon: "people" },
  { name: "Run on Bolt", sub: "Production on AWS", icon: "server" },
];
const shipChecks = [{ label: "Security scan", at: 24 }, { label: "Bolt compliance", at: 28 }, { label: "Row-level security", at: 32 }];
const SHIP_END = 56;

const CheckMark = ({ on }: { on: boolean }) => (
  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
    <circle cx="12" cy="12" r="10" fill={on ? "rgba(45,212,191,0.18)" : "none"} stroke={on ? BOLT_COLOR : "rgba(184,200,218,0.35)"} strokeWidth="1.6" />
    {on && <path d="m7.5 12.5 3 3 6-7" fill="none" stroke={BOLT_COLOR} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />}
  </svg>
);

// Live, illustrative walk of one app from idea to production
function BoltShipDemo({ autoStart = false, big = false, trigger = 0 }: { autoStart?: boolean; big?: boolean; trigger?: number }) {
  const [t, setT] = useState(0);
  const [running, setRunning] = useState(false);
  useEffect(() => { if (!trigger) return; setT(0); setRunning(true); }, [trigger]);
  useEffect(() => {
    if (!autoStart) return;
    const id = window.setTimeout(() => { setT(0); setRunning(true); }, 700);
    return () => window.clearTimeout(id);
  }, [autoStart]);
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setT((v) => Math.min(SHIP_END, v + 1)), prefersReducedMotion() ? 60 : 170);
    return () => window.clearInterval(id);
  }, [running]);
  useEffect(() => { if (t >= SHIP_END) setRunning(false); }, [t]);
  const ship = () => { setT(0); setRunning(true); };
  const reset = () => { setRunning(false); setT(0); };

  const started = t > 0;
  const station = t < 20 ? 0 : t < 32 ? 1 : t < 40 ? 2 : 3;
  const day = !started ? 0 : t < 20 ? 1 + Math.floor((t / 20) * 6.99) : t < 32 ? 8 : t < 40 ? (t < 36 ? 9 : 10) : Math.min(14, 11 + Math.floor(((t - 40) / 12) * 3.99));
  const approved = t >= 38;
  const deployed = t >= 48;
  const done = t >= 52;
  const week = Math.max(1, Math.ceil(day / 7));
  const status = !started ? "Press Ship an app to follow one app from idea to production." : done ? "Live on Bolt in 14 days. The traditional path is still in week 2 of requirements." : station === 0 ? "Building with Claude Code" : station === 1 ? "AI review running automated checks" : station === 2 ? (approved ? "Engineer approved" : "Engineer reviewing the code") : "Deploying to Bolt";
  const fs = big ? 1.2 : 1;

  return (
    <Card style={{ padding: big ? "28px 32px" : "clamp(16px, 2.5vw, 24px)", position: "relative", overflow: "hidden" }}>
      <div style={{ display: "flex", gap: 16, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", marginBottom: 22 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <h3 style={{ margin: 0, fontSize: 20 * fs, color: "#FFFFFF" }}>Ship an app</h3>
          <span style={{ fontSize: 13, fontWeight: 600, letterSpacing: 0.8, textTransform: "uppercase", color: "#93C5FD", border: "1px solid rgba(147,197,253,0.4)", borderRadius: 5, padding: "2px 8px" }}>Illustrative</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, minHeight: 46 }}>
          <span aria-hidden="true" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 28 * fs, fontWeight: 700, color: started ? BOLT_COLOR : "rgba(184,200,218,0.5)", fontVariantNumeric: "tabular-nums", minWidth: 130 * fs, textAlign: "right" }}>{"Day " + day}</span>
          {!running && <BoltButton onClick={ship} style={{ background: BOLT_COLOR, color: "#0B1A33", borderColor: BOLT_COLOR }}><span>{done ? "Ship another" : "Ship an app"}</span><BoltIcon kind="arrow" /></BoltButton>}
          {started && !running && <BoltButton onClick={reset} style={{ background: "transparent" }}><span>Reset</span></BoltButton>}
        </div>
      </div>

      <p style={{ margin: "0 0 10px", fontSize: 15 * fs, fontWeight: 600, color: BOLT_COLOR }}>With Bolt</p>
      <div style={{ position: "relative", paddingTop: 36 }}>
        <div aria-hidden="true" style={{ position: "absolute", left: "12.5%", right: "12.5%", top: 63, height: 2, background: "rgba(184,200,218,0.18)" }}>
          <div className="bolt-anim" style={{ height: "100%", width: `${started ? (station / 3) * 100 : 0}%`, background: BOLT_COLOR, transition: "width 0.6s ease" }} />
        </div>
        <div aria-hidden="true" className="bolt-anim" style={{ position: "absolute", top: 0, left: `${station * 25 + 12.5}%`, transform: "translateX(-50%)", transition: "left 0.6s cubic-bezier(.2,.7,.2,1)", zIndex: 2, opacity: started ? 1 : 0 }}>
          <div key={deployed ? "live" : "moving"} style={{ display: "flex", alignItems: "center", gap: 6, background: deployed ? BOLT_COLOR : "#1E3A8A", color: deployed ? "#0B1A33" : "#FFFFFF", border: `1px solid ${deployed ? BOLT_COLOR : "#60A5FA"}`, borderRadius: 8, padding: "4px 10px", fontSize: 13, fontWeight: 700, whiteSpace: "nowrap", animation: deployed ? "boltFlash 1.1s ease-out 2" : undefined }}>
            <BoltGlyphIcon kind="app" size={15} color={deployed ? "#0B1A33" : "#FFFFFF"} />{deployed ? "Live" : "New app"}
          </div>
        </div>
        <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 10 }}>
          {shipStations.map((st, i) => {
            const active = started && station === i && !done;
            const complete = started && (station > i || done);
            return (
              <li key={st.name} style={{ textAlign: "center", padding: "0 4px" }}>
                <div style={{ width: 56, height: 56, margin: "0 auto", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", zIndex: 1, background: complete ? "rgba(45,212,191,0.18)" : "#0F2342", border: `2px solid ${active || complete ? BOLT_COLOR : "rgba(184,200,218,0.3)"}`, boxShadow: active ? `0 0 22px ${BOLT_COLOR}66` : "none", transition: "all 0.4s ease" }}>
                  <BoltGlyphIcon kind={st.icon} size={24} color={active || complete ? BOLT_COLOR : "#B8C8DA"} />
                </div>
                <p style={{ margin: "12px 0 2px", fontSize: 16 * fs, fontWeight: 700, color: "#FFFFFF" }}>{st.name}</p>
                <p style={{ margin: 0, fontSize: 14 * fs, color: "#B8C8DA" }}>{st.sub}</p>
                <div style={{ marginTop: 12, minHeight: 74, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                  {i === 0 && (
                    <div style={{ width: "80%", height: 6, borderRadius: 3, background: "rgba(184,200,218,0.15)", overflow: "hidden" }}>
                      <div className="bolt-anim" style={{ height: "100%", width: `${Math.min(1, t / 20) * 100}%`, background: BOLT_COLOR, transition: "width 0.2s linear" }} />
                    </div>
                  )}
                  {i === 1 && shipChecks.map((c) => (
                    <span key={c.label} style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 14 * fs, color: t >= c.at ? "#E2EAF2" : "#7F93AE" }}><CheckMark on={t >= c.at} />{c.label}</span>
                  ))}
                  {i === 2 && (
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 15 * fs, fontWeight: 600, color: approved ? BOLT_COLOR : "#7F93AE" }}>
                      <CheckMark on={approved} />{approved ? "Approved" : "Pending"}
                    </span>
                  )}
                  {i === 3 && (
                    <span key={deployed ? "on" : "off"} className="bolt-anim" style={{ fontSize: 15 * fs, fontWeight: 700, color: deployed ? BOLT_COLOR : "#7F93AE", animation: deployed ? "boltPop 0.5s ease-out both" : undefined }}>{deployed ? "In production" : "Waiting"}</span>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <div style={{ marginTop: 18, paddingTop: 16, borderTop: "1px solid rgba(184,200,218,0.16)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 8 }}>
          <span style={{ fontSize: 15 * fs, fontWeight: 600, color: "#B8C8DA" }}>Traditional, same {day || 14} days</span>
          <span style={{ fontSize: 15 * fs, color: "#B8C8DA" }}>{started ? `Week ${week} of ~26 · still in Requirements` : "~26 weeks to production"}</span>
        </div>
        <div style={{ height: 8, borderRadius: 4, background: "rgba(184,200,218,0.12)", overflow: "hidden" }}>
          <div className="bolt-anim" style={{ height: "100%", width: `${(day / 182) * 100}%`, background: "#B8C8DA", transition: "width 0.2s linear" }} />
        </div>
      </div>
      <p aria-live="polite" style={{ margin: "14px 0 0", fontSize: 15 * fs, color: done ? BOLT_COLOR : "#D0DAE6", fontWeight: done ? 700 : 400 }}>{status}</p>
    </Card>
  );
}

// Isometric stack: Applications on Bolt on the Data Platform
type HeroLayer = "apps" | "bolt" | "data";

function BoltHeroStack({ onLayer, autoExplode = false, maxWidth = 370, litLayer, labels, ariaLabel }: { onLayer?: (layer: HeroLayer) => void; autoExplode?: boolean; maxWidth?: number; litLayer?: HeroLayer; labels?: Partial<Record<HeroLayer, { title: string; sub: string }>>; ariaLabel?: string }) {
  const [hover, setHover] = useState(false);
  const [focusLayer, setFocusLayer] = useState<HeroLayer | null>(null);
  const [auto, setAuto] = useState(false);
  useEffect(() => {
    if (!autoExplode) return;
    const id = window.setTimeout(() => setAuto(true), 900);
    return () => window.clearTimeout(id);
  }, [autoExplode]);
  const [motionOk, setMotionOk] = useState(false);
  useEffect(() => { setMotionOk(!prefersReducedMotion()); }, []);
  const exploded = hover || auto || focusLayer !== null;
  const cx = 112, w = 84, h = 34, t = 10;
  const slab = (y: number, color: string, lit: boolean, t: number = 10) => (
    <g>
      <polygon points={`${cx - w},${y} ${cx},${y + h} ${cx},${y + h + t} ${cx - w},${y + t}`} fill={color} fillOpacity={0.16} stroke={color} strokeOpacity={0.5} />
      <polygon points={`${cx},${y + h} ${cx + w},${y} ${cx + w},${y + t} ${cx},${y + h + t}`} fill={color} fillOpacity={0.26} stroke={color} strokeOpacity={0.5} />
      <polygon points={`${cx},${y - h} ${cx + w},${y} ${cx},${y + h} ${cx - w},${y}`} fill={color} fillOpacity={lit ? 0.38 : 0.22} stroke={color} strokeWidth={lit ? 2.2 : 1.4} />
    </g>
  );
  // Map square face coords (-1..1) onto a slab's isometric top face
  const face = (y: number) => `matrix(${w / 2}, ${h / 2}, ${-w / 2}, ${h / 2}, ${cx}, ${y})`;
  const BOLT_CYAN = "#22D3EE";
  const boltSlab = (y: number, isLit: boolean) => (
    <g>
      {slab(y, BOLT_CYAN, isLit)}
      <g transform={face(y)}>
        <g className="bolt-anim" style={{ animation: "boltPulse 3.2s ease-in-out infinite" }}>
          {["M -0.92 -0.32 H -0.42", "M 0.42 0.32 H 0.92", "M -0.32 0.92 V 0.42", "M 0.32 -0.92 V -0.42", "M -0.92 0.4 H -0.55 V 0.62", "M 0.92 -0.4 H 0.55 V -0.62"].map((d) => (
            <path key={d} d={d} fill="none" stroke={BOLT_CYAN} strokeOpacity={0.75} strokeWidth={1.1} vectorEffect="non-scaling-stroke" />
          ))}
          {[[-0.42, -0.32], [0.42, 0.32], [-0.32, 0.42], [0.32, -0.42], [-0.55, 0.62], [0.55, -0.62]].map(([u, v]) => <circle key={`${u}${v}`} cx={u} cy={v} r={0.05} fill={BOLT_CYAN} />)}
        </g>
      </g>
      <ellipse cx={cx} cy={y} rx={22} ry={9} fill={BOLT_CYAN} fillOpacity={0.25} />
      <g transform={`translate(${cx - 12.5}, ${y - 21}) scale(1.05)`} style={{ filter: `drop-shadow(0 0 6px ${BOLT_CYAN})` }}>
        <path d="M13 2 4.5 13H12l-1 9 8.5-11H12l1-9Z" fill={BOLT_CYAN} fillOpacity={isLit ? 0.95 : 0.8} stroke="#ECFEFF" strokeWidth={1.3} strokeLinejoin="round" />
      </g>
    </g>
  );
  const DATA_GREEN = "#10B981";
  const dataSlab = (y: number, isLit: boolean) => (
    <g>
      {slab(y + 14, DATA_GREEN, false, 4)}
      {slab(y + 7, DATA_GREEN, false, 4)}
      {slab(y, DATA_GREEN, isLit, 4)}
      <g transform={face(y)}>
        {dataLayer.map((d, k) => {
          const col = k % 4, row = Math.floor(k / 4);
          const u = -0.78 + col * 0.4, v = -0.42 + row * 0.46;
          return <rect key={d.id} x={u} y={v} width={0.3} height={0.36} rx={0.05} fill={d.color} fillOpacity={isLit ? 0.75 : 0.55} stroke={d.color} strokeWidth={0.8} vectorEffect="non-scaling-stroke" className="bolt-anim" style={{ animation: `boltPulse 4s ease-in-out ${k * 0.5}s infinite` }} />;
        })}
      </g>
    </g>
  );
  const cube = (x: number, y: number) => {
    const cw = 16, ch = 8, ct = 16;
    return (
      <g key={`${x}-${y}`}>
        <polygon points={`${x - cw},${y} ${x},${y + ch} ${x},${y + ch + ct} ${x - cw},${y + ct}`} fill="#3B82F6" fillOpacity={0.35} stroke="#3B82F6" />
        <polygon points={`${x},${y + ch} ${x + cw},${y} ${x + cw},${y + ct} ${x},${y + ch + ct}`} fill="#3B82F6" fillOpacity={0.55} stroke="#3B82F6" />
        <polygon points={`${x},${y - ch} ${x + cw},${y} ${x},${y + ch} ${x - cw},${y}`} fill="#93C5FD" fillOpacity={0.7} stroke="#3B82F6" />
      </g>
    );
  };
  const layers: { id: HeroLayer; y: number; dy: number; title: string; sub: string; color: string; action: string }[] = ([
    { id: "apps", y: 62, dy: -22, title: "Applications", sub: "Built by the business", color: "#60A5FA", action: "Open Solutions" },
    { id: "bolt", y: 126, dy: 0, title: "Bolt Build", sub: "Build fast with AI", color: "#22D3EE", action: "See how it works" },
    { id: "data", y: 190, dy: 20, title: "Bolt Data", sub: "Governed data", color: "#34D399", action: "Open Bolt Data" },
  ] as { id: HeroLayer; y: number; dy: number; title: string; sub: string; color: string; action: string }[]).map((l) => ({ ...l, ...(labels?.[l.id] || {}) }));
  const interactive = !!onLayer;
  const layerProps = (l: (typeof layers)[number]) => interactive ? {
    role: "button" as const, tabIndex: 0, "aria-label": `${l.title}: ${l.action}`,
    onClick: () => onLayer && onLayer(l.id),
    onKeyDown: (e: React.KeyboardEvent<SVGGElement>) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (onLayer) onLayer(l.id); } },
    onFocus: () => setFocusLayer(l.id), onBlur: () => setFocusLayer(null),
    style: { cursor: "pointer", outline: "none", transform: `translateY(${exploded ? l.dy : 0}px)`, transition: "transform 0.55s cubic-bezier(.2,.7,.2,1)" } as React.CSSProperties,
  } : { style: { transform: `translateY(${exploded ? l.dy : 0}px)`, transition: "transform 0.55s cubic-bezier(.2,.7,.2,1)" } as React.CSSProperties };
  const lit = (id: HeroLayer) => focusLayer === id || litLayer === id;
  return (
    <svg role={interactive ? "group" : "img"} aria-label={ariaLabel || "Applications built with Bolt Build, which runs on Bolt Data"} viewBox="0 -20 370 290" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} style={{ width: "100%", maxWidth, height: "auto", display: "block", overflow: "visible" }}>
      <defs>
        <radialGradient id="boltHeroGlow" cx="35%" cy="55%" r="55%">
          <stop offset="0%" stopColor={BOLT_COLOR} stopOpacity={0.28} />
          <stop offset="100%" stopColor={BOLT_COLOR} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse className="bolt-anim" cx={112} cy={140} rx={108} ry={100} fill="url(#boltHeroGlow)" style={{ animation: "boltGlow 5s ease-in-out infinite" }} />
      {[layers[2], layers[1], layers[0]].map((l) => (
        <g key={l.id} {...layerProps(l)}>
          {l.id === "apps" ? (
            <g className="bolt-anim" style={{ animation: exploded ? undefined : "boltFloat 4s ease-in-out infinite" }}>
              {cube(80, 54)}{cube(112, 40)}{cube(144, 54)}{cube(112, 68)}
            </g>
          ) : l.id === "bolt" ? boltSlab(l.y, lit("bolt")) : dataSlab(l.y, lit("data"))}
          <line x1={cx + w + 4} y1={l.y} x2={212} y2={l.y} stroke={l.color} strokeOpacity={exploded ? 0.9 : 0.5} strokeDasharray="3 3" />
          <text x={218} y={l.y - 2} fontSize={14} fontWeight={700} fill="#FFFFFF" fontFamily="DM Sans, sans-serif">{l.title}</text>
          <text x={218} y={l.y + 15} fontSize={12} fill={exploded && interactive ? l.color : "#B8C8DA"} fontFamily="DM Sans, sans-serif">{exploded && interactive ? l.action + " →" : l.sub}</text>
        </g>
      ))}
      {motionOk && (
        <g aria-hidden="true" style={{ pointerEvents: "none", filter: `drop-shadow(0 0 4px ${BOLT_COLOR})` }}>
          {[-34, 18, -10, 30, -22, 6, 40, -40].map((dx, i) => (
            <circle key={i} cx={cx + dx} cy={212} r={i % 3 === 0 ? 3.6 : 2.7} fill="#34D399" opacity={0}>
              <animate attributeName="cy" values="196;126;46" keyTimes="0;0.5;1" dur="3.6s" begin={`${i * 0.45}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.8;1" dur="3.6s" begin={`${i * 0.45}s`} repeatCount="indefinite" />
              <animate attributeName="fill" values="#34D399;#2DD4BF;#93C5FD" keyTimes="0;0.5;1" dur="3.6s" begin={`${i * 0.45}s`} repeatCount="indefinite" />
            </circle>
          ))}
        </g>
      )}
    </svg>
  );
}

// Certification seal: one ring segment lights up per module explored
function BoltBuilderSeal({ visited }: { visited: number[] }) {
  const r = 54, c = 2 * Math.PI * r, seg = c / 4, gap = 10;
  const done = visited.length === 4;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <div style={{ position: "relative", width: 140, height: 140 }}>
        <svg aria-hidden="true" viewBox="0 0 140 140" width={140} height={140} style={{ filter: done ? `drop-shadow(0 0 14px ${BOLT_COLOR}88)` : "none", transition: "filter 0.4s ease" }}>
          <circle cx={70} cy={70} r={64} fill="rgba(16,34,66,0.8)" stroke="rgba(184,200,218,0.18)" />
          <g transform="rotate(-90 70 70)">
            {[0, 1, 2, 3].map((i) => (
              <circle key={i} cx={70} cy={70} r={r} fill="none" stroke={visited.includes(i) ? BOLT_COLOR : "rgba(184,200,218,0.22)"} strokeWidth={7} strokeLinecap="round" strokeDasharray={`${seg - gap} ${c - (seg - gap)}`} strokeDashoffset={-(i * seg + gap / 2)} style={{ transition: "stroke 0.4s ease" }} />
            ))}
          </g>
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2 }}>
          <BoltGlyphIcon kind="bolt" size={30} color={done ? BOLT_COLOR : "#D0DAE6"} />
          <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, fontWeight: 600, letterSpacing: 1.2, color: done ? BOLT_COLOR : "#B8C8DA" }}>{"BUILDER"}</span>
        </div>
      </div>
      <p style={{ margin: 0, fontSize: 15, color: done ? BOLT_COLOR : "#B8C8DA", textAlign: "center", fontWeight: done ? 700 : 400 }} aria-live="polite">{done ? "Certified Full Stack Builder" : visited.length + " of 4 modules explored"}</p>
    </div>
  );
}

function BoltSealAuto() {
  const [visited, setVisited] = useState<number[]>([]);
  useEffect(() => {
    let i = 0;
    const id = window.setInterval(() => { i += 1; setVisited([0, 1, 2, 3].slice(0, i)); if (i >= 4) window.clearInterval(id); }, prefersReducedMotion() ? 10 : 550);
    return () => window.clearInterval(id);
  }, []);
  return <BoltBuilderSeal visited={visited} />;
}

// Drag-the-timeline: both paths on one 26-week axis. Phase lengths are midpoints of the stage timings in the full comparison.
type TlPhase = { name: string; from: number; to: number };
const TL_MAX = 26;
const BOLT_LIVE = 3.6;
const tlTrad: TlPhase[] = [
  { name: "Requirements", from: 0, to: 3.5 },
  { name: "Business Case", from: 3.5, to: 8.5 },
  { name: "Prototyping", from: 8.5, to: 13.5 },
  { name: "Build & Test", from: 13.5, to: 23 },
  { name: "Deploy", from: 23, to: 26 },
];
const tlBolt: TlPhase[] = [
  { name: "Build prototype", from: 0, to: 1.5 },
  { name: "Iterate", from: 1.5, to: 3 },
  { name: "AI + Engineer Review", from: 3, to: 3.4 },
  { name: "Bolt Deploy", from: 3.4, to: BOLT_LIVE },
  { name: "In production", from: BOLT_LIVE, to: TL_MAX },
];
const tlPhaseName = (phases: TlPhase[], w: number) => (phases.find((p) => w < p.to) || phases[phases.length - 1]).name;
const MONO = "'JetBrains Mono', monospace";

function BoltTimeBar({ big = false }: { big?: boolean }) {
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.4);
  const [week, setWeek] = useState(0);
  const [manual, setManual] = useState(false);
  const [sweep, setSweep] = useState(0);
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    if (!inView || manual) return;
    if (prefersReducedMotion()) { setWeek(TL_MAX); return; }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const x = Math.min(1, (now - start) / 4200);
      setWeek((x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2) * TL_MAX);
      if (x < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, manual, sweep]);
  const replay = () => { setManual(false); setWeek(0); setSweep((s) => s + 1); };

  const wk = week <= 0 ? 0 : Math.ceil(week - 0.01);
  const tradLive = week >= TL_MAX - 0.01;
  const boltLive = week >= BOLT_LIVE;
  const boltWeeks = Math.floor(week - BOLT_LIVE);
  const tradStatus = week <= 0 ? "Not started" : tradLive ? "Live in production" : tlPhaseName(tlTrad, week);
  const boltStatus = week <= 0 ? "Not started" : !boltLive ? tlPhaseName(tlBolt, week) : boltWeeks < 1 ? "Live in production" : `Live · ${boltWeeks} week${boltWeeks === 1 ? "" : "s"} in production`;
  const H = big ? 30 : 24;
  const pct = (w: number) => `${(w / TL_MAX) * 100}%`;

  const lane = (phases: TlPhase[], color: string, status: string, live: boolean) => (
    <div style={{ height: H + 32 }}>
      <div style={{ position: "relative", height: H }}>
        {phases.map((p, i) => {
          const fill = Math.max(0, Math.min(1, (week - p.from) / (p.to - p.from)));
          const widthPct = ((p.to - p.from) / TL_MAX) * 100;
          const prod = p.name === "In production";
          return (
            <div key={p.name} style={{ position: "absolute", top: 0, bottom: 0, left: `calc(${pct(p.from)} + 1px)`, width: `calc(${widthPct}% - 2px)`, borderRadius: 5, background: "rgba(184,200,218,0.07)", border: "1px solid rgba(184,200,218,0.14)", overflow: "hidden", boxSizing: "border-box" }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${fill * 100}%`, background: prod ? `repeating-linear-gradient(135deg, ${color}66 0 8px, ${color}33 8px 16px)` : color, opacity: prod ? 1 : i % 2 ? 0.72 : 0.95 }} />
              {widthPct > 9 && <span style={{ position: "relative", display: "block", padding: "0 8px", lineHeight: `${H - 2}px`, fontSize: big ? 14 : 12.5, fontWeight: 600, color: prod ? "#E2EAF2" : fill > 0.45 ? "#0B1A33" : "#B8C8DA", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.name}</span>}
            </div>
          );
        })}
      </div>
      <p style={{ margin: "7px 0 0", fontSize: big ? 16 : 14.5, fontWeight: live ? 700 : 500, color: live ? color : "#D0DAE6", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{status}</p>
    </div>
  );

  return (
    <div ref={ref} style={{ marginBottom: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 14, flexWrap: "wrap" }}>
          <span aria-hidden="true" style={{ fontFamily: MONO, fontSize: big ? 34 : 26, fontWeight: 700, color: "#FFFFFF", fontVariantNumeric: "tabular-nums", minWidth: big ? 170 : 128 }}>{"Week " + wk}</span>
          <span style={{ fontSize: big ? 17 : 15, color: "#B8C8DA" }}>Drag the timeline to compare</span>
        </div>
        <button type="button" data-demo-control onClick={replay} style={{ background: "transparent", border: "1px solid rgba(184,200,218,0.35)", borderRadius: 8, cursor: "pointer", color: "#D0DAE6", fontSize: 14, fontWeight: 600, fontFamily: "inherit", padding: "6px 12px", display: "inline-flex", alignItems: "center", gap: 6 }}>
          <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24"><path d="M7 4v16l13-8L7 4Z" fill="currentColor" /></svg>
          Play
        </button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(88px, 140px) minmax(0, 1fr)", gap: "0 16px" }}>
        <div aria-hidden="true">
          {([["Traditional", "#FFFFFF"], ["With Bolt", BOLT_COLOR]] as const).map(([label, color]) => (
            <div key={label} style={{ height: H + 32, lineHeight: `${H}px`, fontSize: big ? 19 : 17, fontWeight: 600, color }}>{label}</div>
          ))}
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ position: "relative", borderRadius: 6, outline: focused ? "3px solid #FFFFFF" : "none", outlineOffset: 8 }}>
            <div aria-hidden="true">
              {lane(tlTrad, "#B8C8DA", tradStatus, tradLive)}
              {lane(tlBolt, BOLT_COLOR, boltStatus, boltLive)}
            </div>
            <div aria-hidden="true" style={{ position: "absolute", top: -8, height: 2 * H + 32 + 16, left: pct(week), width: 2, marginLeft: -1, background: "#FFFFFF", boxShadow: "0 0 10px rgba(255,255,255,0.55)", pointerEvents: "none" }}>
              <span style={{ position: "absolute", top: -10, left: -9, width: 20, height: 20, boxSizing: "border-box", borderRadius: "50%", background: BOLT_COLOR, border: "3px solid #FFFFFF", boxShadow: `0 0 16px ${BOLT_COLOR}` }} />
            </div>
            <input
              type="range" className="bolt-range" min={0} max={TL_MAX} step={0.5}
              value={Math.round(week * 2) / 2}
              onChange={(ev) => { setManual(true); setWeek(Number(ev.target.value)); }}
              onFocus={(ev) => setFocused(ev.currentTarget.matches(":focus-visible"))} onBlur={() => setFocused(false)}
              aria-label="Weeks since kickoff"
              aria-valuetext={`Week ${wk}. Traditional: ${tradStatus}. With Bolt: ${boltStatus}.`}
              style={{ position: "absolute", left: 0, right: 0, top: -14, width: "100%", height: `calc(100% + 14px)`, margin: 0, opacity: 0, cursor: "ew-resize" }}
            />
          </div>
          <div aria-hidden="true" style={{ position: "relative", height: 18, marginTop: 2 }}>
            {[0, 4, 8, 12, 16, 20, 26].map((w) => (
              <span key={w} style={{ position: "absolute", left: pct(w), transform: w === 0 ? "none" : w === TL_MAX ? "translateX(-100%)" : "translateX(-50%)", fontSize: 12, color: "#7F93AE", fontFamily: MONO, whiteSpace: "nowrap" }}>{w === TL_MAX ? "26 wk" : "" + w}</span>
            ))}
          </div>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginTop: 12 }}>
        <p className="bolt-anim" style={{ margin: 0, fontSize: big ? 18 : 16, fontWeight: 700, color: BOLT_COLOR, opacity: tradLive ? 1 : 0, transition: "opacity 0.5s ease" }}>{"Same 26 weeks: the Bolt app has been live for about 22 of them."}</p>
        <p style={{ margin: 0, fontSize: 13, color: "#7F93AE" }}>{"Illustrative: midpoints of the stage timings below"}</p>
      </div>
    </div>
  );
}

// Before/after split: drag the divider between today's handoff chain and the Bolt path
function BoltSplitCompare() {
  const [pos, setPos] = useState(50);
  const [anim, setAnim] = useState(false);
  const [focused, setFocused] = useState(false);
  const touched = useRef(false);
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.4);
  useEffect(() => {
    if (!inView || prefersReducedMotion()) return;
    setAnim(true);
    const steps: [number, number][] = [[350, 68], [1150, 34], [1950, 50], [2700, -1]];
    const ids = steps.map(([ms, v]) => window.setTimeout(() => { if (v < 0) setAnim(false); else if (!touched.current) setPos(v); }, ms));
    return () => ids.forEach((id) => window.clearTimeout(id));
  }, [inView]);
  const ease = "cubic-bezier(.4,0,.2,1)";
  const [trad, bolt] = boltProcessPaths;
  const stats = [
    [{ v: "~6 months", l: "idea to production" }, { v: "4+", l: "handoffs" }],
    [{ v: "2–4 weeks", l: "idea to production" }, { v: "1", l: "handoff" }],
  ];
  const pane = (isBolt: boolean) => {
    const path = isBolt ? bolt : trad;
    const color = isBolt ? BOLT_COLOR : "#B8C8DA";
    return (
      <div className="bolt-split-inner" style={{ width: "100%", minWidth: 340, flexShrink: 0, boxSizing: "border-box", padding: "clamp(18px, 2.5vw, 28px)" }}>
        <p style={{ fontFamily: MONO, fontSize: 13, fontWeight: 600, letterSpacing: 1.2, textTransform: "uppercase", color, margin: "0 0 6px" }}>{isBolt ? "With Bolt" : "Today"}</p>
        <h3 style={{ fontSize: 19, color: "#FFFFFF", margin: 0 }}>{path.title}</h3>
        <div style={{ display: "flex", gap: 28, margin: "14px 0 18px", flexWrap: "wrap" }}>
          {stats[isBolt ? 1 : 0].map((s) => (
            <div key={s.l}><div style={{ fontSize: 28, fontWeight: 700, color, lineHeight: 1.1, letterSpacing: -0.4 }}>{s.v}</div><div style={{ fontSize: 14, color: "#B8C8DA", marginTop: 2 }}>{s.l}</div></div>
          ))}
        </div>
        <ol aria-label={path.title + " stages"} style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {path.steps.map((step, i) => {
            const handoff = i > 0 && (!isBolt || step.name === "AI + Engineer Review");
            return (
              <li key={step.name}>
                {i > 0 && (
                  <div aria-hidden="true" style={{ display: "flex", alignItems: "center", gap: 10, height: 26, paddingLeft: 12 }}>
                    <span style={{ width: 2, alignSelf: "stretch", background: handoff ? "repeating-linear-gradient(#F59E0B 0 4px, transparent 4px 8px)" : color, opacity: handoff ? 1 : 0.7 }} />
                    {handoff && (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 700, letterSpacing: 0.4, textTransform: "uppercase", color: "#FBBF24", border: "1px solid rgba(245,158,11,0.5)", background: "rgba(245,158,11,0.12)", borderRadius: 5, padding: "1px 7px" }}>
                        <svg width="12" height="12" viewBox="0 0 24 24"><path d="M4 8h14m-4-4 4 4-4 4M20 16H6m4-4-4 4 4 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        Handoff
                      </span>
                    )}
                  </div>
                )}
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span aria-hidden="true" style={{ width: 26, height: 26, flexShrink: 0, borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", border: `1.5px solid ${color}`, color, fontSize: 13, fontWeight: 700, fontFamily: MONO }}>{i + 1}</span>
                  <span style={{ minWidth: 0 }}>
                    <span style={{ display: "block", fontSize: 16, fontWeight: 600, color: "#FFFFFF", lineHeight: 1.3 }}>{step.name}</span>
                    <span style={{ display: "block", fontSize: 14, color: "#B8C8DA", lineHeight: 1.35 }}>{step.owner}</span>
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    );
  };
  return (
    <div ref={ref}>
      <div className="bolt-split" style={{ position: "relative", display: "flex", borderRadius: 16, overflow: "hidden", border: "1px solid rgba(184,200,218,0.2)", outline: focused ? "3px solid #FFFFFF" : "none", outlineOffset: 3 }}>
        <div className="bolt-split-pane bolt-anim" style={{ width: `${pos}%`, overflow: "hidden", display: "flex", background: "linear-gradient(160deg, rgba(184,200,218,0.10), rgba(16,34,66,0.55))", transition: anim ? `width 0.7s ${ease}` : "none" }}>{pane(false)}</div>
        <div className="bolt-split-pane bolt-anim" style={{ width: `${100 - pos}%`, overflow: "hidden", display: "flex", justifyContent: "flex-end", background: "linear-gradient(160deg, rgba(45,212,191,0.06), rgba(45,212,191,0.16))", transition: anim ? `width 0.7s ${ease}` : "none" }}>{pane(true)}</div>
        <div className="bolt-split-handle bolt-anim" aria-hidden="true" style={{ position: "absolute", top: 0, bottom: 0, left: `${pos}%`, width: 0, pointerEvents: "none", transition: anim ? `left 0.7s ${ease}` : "none" }}>
          <span style={{ position: "absolute", top: 0, bottom: 0, left: -1, width: 2, background: `linear-gradient(rgba(45,212,191,0.1), ${BOLT_COLOR}, rgba(45,212,191,0.1))` }} />
          <span style={{ position: "absolute", top: "50%", left: -23, width: 46, height: 46, marginTop: -23, boxSizing: "border-box", borderRadius: "50%", background: "#0B1A33", border: `2px solid ${BOLT_COLOR}`, boxShadow: `0 0 20px ${BOLT_COLOR}88`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="24" height="24" viewBox="0 0 24 24"><path d="m9 7-5 5 5 5m6-10 5 5-5 5" fill="none" stroke={BOLT_COLOR} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
        </div>
        <input
          type="range" className="bolt-range bolt-split-input" min={18} max={82} step={1} value={pos}
          onChange={(ev) => { touched.current = true; setAnim(false); setPos(Number(ev.target.value)); }}
          onFocus={(ev) => setFocused(ev.currentTarget.matches(":focus-visible"))} onBlur={() => setFocused(false)}
          aria-label="Divider between traditional development and Bolt"
          aria-valuetext={`${pos}% traditional, ${100 - pos}% Bolt`}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", margin: 0, opacity: 0, cursor: "ew-resize" }}
        />
      </div>
      <p className="bolt-split-hint" style={{ margin: "10px 0 0", textAlign: "center", fontSize: 14, color: "#7F93AE" }}>{"Drag the divider to compare"}</p>
    </div>
  );
}

// "Built live": a scripted Claude Code session, then the app it produced
const BUILD_PROMPT = "Build a dashboard that tracks payer denials across our oncology practices by payer and reason, with a CSV export for the billing team. Use the Bolt app template.";
const BUILD_LINES: { kind: "info" | "add" | "ok"; text: string }[] = [
  { kind: "info", text: "Reading CLAUDE.md and the Bolt app template" },
  { kind: "info", text: "Plan: 2 pages, 2 tables, 1 export" },
  { kind: "add", text: "supabase/migrations/001_denials.sql" },
  { kind: "add", text: "src/app/denials/page.tsx" },
  { kind: "add", text: "src/components/DenialsByPayer.tsx" },
  { kind: "add", text: "src/app/api/export/route.ts" },
  { kind: "info", text: "Adding row-level security policies" },
  { kind: "ok", text: "Build passed · 14 tests passed" },
  { kind: "ok", text: "Pull request opened for Bolt review" },
];
const CHAR_MS = 20;
const TYPE_END = BUILD_PROMPT.length * CHAR_MS;
const buildLineAt = (i: number) => TYPE_END + 450 + i * 430;
const BUILD_DONE = buildLineAt(BUILD_LINES.length - 1) + 600;
const BUILD_END = BUILD_DONE + 2000;
const sampleDenials = [{ payer: "Payer A", n: 42 }, { payer: "Payer B", n: 31 }, { payer: "Payer C", n: 24 }, { payer: "Payer D", n: 18 }, { payer: "Other", n: 13 }];

// Optional replacement content for BoltLiveBuild. With no content it runs the original payer-denials session unchanged.
type BuildContent = {
  windowTitle: string; prompt: string; lines: { kind: "info" | "add" | "ok"; text: string }[]; doneCaption: string;
  app: { title: string; tag: string; subLabel: string; columns: string[]; rows: { drug: string; price: number; reimbursement: number; rebate: number; units: number }[]; chartCaption: string; layers: { label: string; icon: BoltGlyph }[] };
};
const MCK_BLUE = "#005A8C";
// EOT scene 1: the practice financial performance app from the Bolt promo video's Scene 3 (illustrative figures, $K)
const eotBuildContent: BuildContent = {
  windowTitle: "claude \u00B7 practice-financials",
  prompt: "Build an app that shows a practice's financial performance: drug pricing, reimbursement, rebates and utilization. Use the Bolt app template.",
  lines: [
    { kind: "info", text: "Reading the Bolt app template" },
    { kind: "info", text: "Written specification: one row per drug, from Bolt Data" },
    { kind: "add", text: "Drug pricing and utilization view" },
    { kind: "add", text: "Revenue cycle reimbursement view" },
    { kind: "add", text: "Manufacturer rebates view" },
    { kind: "info", text: "Applying security, user access and audit trail" },
    { kind: "ok", text: "Build passed \u00B7 14 tests passed" },
    { kind: "ok", text: "Sent for engineer review" },
  ],
  doneCaption: "Built. Sent for engineer review.",
  app: {
    title: "Practice financial performance", tag: "Sample data", subLabel: "Sample practice \u00B7 year to date",
    columns: ["Drug", "Price", "Reimbursement", "Rebate"],
    rows: [
      { drug: "Drug A", price: 480, reimbursement: 528, rebate: 72, units: 1200 },
      { drug: "Drug B", price: 350, reimbursement: 385, rebate: 42, units: 950 },
      { drug: "Drug C", price: 250, reimbursement: 275, rebate: 25, units: 1400 },
      { drug: "Drug D", price: 200, reimbursement: 220, rebate: 10, units: 600 },
    ],
    chartCaption: "Utilization (units)",
    layers: [{ label: "Security", icon: "shield" }, { label: "User access", icon: "person" }, { label: "Audit trail", icon: "list" }, { label: "McKesson design", icon: "layers" }],
  },
};

function BoltLiveBuild({ autoStart = false, big = false, onShip }: { autoStart?: boolean; big?: boolean; onShip?: () => void }) {
  const [e, setE] = useState(0);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (!autoStart) return;
    const id = window.setTimeout(() => setRun((r) => r + 1), 600);
    return () => window.clearTimeout(id);
  }, [autoStart]);
  useEffect(() => {
    if (!run) return;
    if (prefersReducedMotion()) { setE(BUILD_END); return; }
    setE(0);
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => { const v = now - start; setE(v); if (v < BUILD_END) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run]);
  const started = run > 0;
  const typing = started && e < TYPE_END;
  const typed = BUILD_PROMPT.slice(0, Math.min(BUILD_PROMPT.length, Math.floor(e / CHAR_MS)));
  const shown = started ? BUILD_LINES.filter((_, i) => e >= buildLineAt(i)) : [];
  const done = started && e >= BUILD_DONE;
  const fs = big ? 1.12 : 1;
  const paneMin = big ? 380 : 340;

  return (
    <Card style={{ padding: big ? "26px 30px" : "clamp(16px, 2.5vw, 24px)" }}>
      <div style={{ display: "flex", gap: 16, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <h3 style={{ margin: 0, fontSize: 20 * fs, color: "#FFFFFF" }}>Build an app</h3>
          <span style={{ fontSize: 13, fontWeight: 600, letterSpacing: 0.8, textTransform: "uppercase", color: "#93C5FD", border: "1px solid rgba(147,197,253,0.4)", borderRadius: 5, padding: "2px 8px" }}>{"Illustrative · sped up"}</span>
        </div>
        <div style={{ minHeight: 44, display: "flex", alignItems: "center" }}>
          {(!started || done) && <BoltButton data-demo-control onClick={() => setRun((r) => r + 1)} style={started ? { background: "transparent" } : { background: BOLT_COLOR, color: "#0B1A33", borderColor: BOLT_COLOR }}><span>{started ? "Replay" : "Start building"}</span>{!started && <BoltIcon kind="arrow" />}</BoltButton>}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 400px), 1fr))", gap: 16 }}>
        <div style={{ background: "#050D1C", border: "1px solid rgba(184,200,218,0.18)", borderRadius: 12, overflow: "hidden", display: "flex", flexDirection: "column", minHeight: paneMin }}>
          <div aria-hidden="true" style={{ display: "flex", alignItems: "center", gap: 7, padding: "10px 14px", borderBottom: "1px solid rgba(184,200,218,0.12)", background: "rgba(16,34,66,0.7)" }}>
            {["#F87171", "#FBBF24", "#34D399"].map((c) => <span key={c} style={{ width: 10, height: 10, borderRadius: "50%", background: c, opacity: 0.8 }} />)}
            <span style={{ marginLeft: 8, fontFamily: MONO, fontSize: 12.5, color: "#7F93AE" }}>{"claude · denials-tracker"}</span>
          </div>
          <div style={{ padding: "16px 18px", fontFamily: MONO, fontSize: 13.5 * fs, lineHeight: 1.7, color: "#D0DAE6", flex: 1 }}>
            {!started ? (
              <p style={{ margin: 0, color: "#7F93AE" }}>{"Press Start building to watch a business owner build with Claude Code."}</p>
            ) : (
              <>
                <p style={{ margin: "0 0 12px", color: "#FFFFFF", fontWeight: 500 }}>
                  <span style={{ color: BOLT_COLOR, fontWeight: 700 }}>{"> "}</span>{typed}
                  {typing && <span className="bolt-anim" style={{ display: "inline-block", width: 8, height: "1.05em", verticalAlign: "text-bottom", background: BOLT_COLOR, marginLeft: 2, animation: "boltBlink 1s steps(1) infinite" }} />}
                </p>
                {shown.map((l, i) => {
                  const latest = i === shown.length - 1 && !done;
                  return (
                    <div key={l.text} className="bolt-anim" style={{ display: "flex", gap: 10, alignItems: "flex-start", animation: "boltIn 0.35s ease-out both" }}>
                      <span aria-hidden="true" style={{ width: 16, flexShrink: 0, display: "inline-flex", justifyContent: "center", paddingTop: 5 }}>
                        {l.kind === "ok" ? (
                          <svg width="14" height="14" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke={BOLT_COLOR} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        ) : l.kind === "add" ? (
                          <svg width="12" height="12" viewBox="0 0 24 24"><path d="M12 4v16M4 12h16" fill="none" stroke="#86EFAC" strokeWidth="3" strokeLinecap="round" /></svg>
                        ) : (
                          <span className="bolt-anim" style={{ width: 8, height: 8, marginTop: 3, borderRadius: "50%", background: latest ? BOLT_COLOR : "#7F93AE", animation: latest ? "boltPulse 0.9s ease-in-out infinite" : undefined }} />
                        )}
                      </span>
                      <span style={{ color: l.kind === "add" ? "#86EFAC" : l.kind === "ok" ? BOLT_COLOR : "#D0DAE6", fontWeight: l.kind === "ok" ? 700 : 400, wordBreak: "break-word" }}>{l.kind === "add" ? "Created " + l.text : l.text}</span>
                    </div>
                  );
                })}
              </>
            )}
          </div>
        </div>

        <div style={{ minHeight: paneMin, display: "flex" }}>
          {!done ? (
            <div style={{ flex: 1, borderRadius: 12, border: "1.5px dashed rgba(184,200,218,0.28)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, color: "#7F93AE", textAlign: "center", padding: 20 }}>
              <span className="bolt-anim" style={{ display: "inline-flex", animation: started ? "boltPulse 1.4s ease-in-out infinite" : undefined }}><BoltGlyphIcon kind="app" size={36} color={started ? BOLT_COLOR : "#7F93AE"} /></span>
              <span style={{ fontSize: 15 * fs }}>{started ? "Building the app..." : "The app appears here when the build finishes"}</span>
            </div>
          ) : (
            <div className="bolt-anim" style={{ position: "relative", flex: 1, borderRadius: 12, overflow: "hidden", background: "#F8FAFC", color: "#0F172A", boxShadow: `0 0 0 1px rgba(45,212,191,0.5), 0 18px 48px rgba(0,0,0,0.35)`, animation: "boltFlip 0.7s ease-out both" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "12px 16px", background: "#0F2A52", color: "#FFFFFF" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 15 * fs, fontWeight: 700 }}><BoltGlyphIcon kind="app" size={18} color="#93C5FD" />Payer Denials</span>
                <span style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: 0.6, textTransform: "uppercase", color: "#0F2A52", background: "#FDE68A", borderRadius: 4, padding: "2px 7px" }}>Sample data</span>
              </div>
              <div style={{ padding: 16 }}>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 10, marginBottom: 16 }}>
                  {[{ l: "Open denials", v: "128" }, { l: "Top payer", v: "Payer A" }, { l: "Export", v: "CSV ready" }].map((tile, i) => (
                    <div key={tile.l} className="bolt-anim" style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: 8, padding: "10px 12px", animation: `boltIn 0.4s ease-out ${0.35 + i * 0.1}s both` }}>
                      <div style={{ fontSize: 12, color: "#64748B" }}>{tile.l}</div>
                      <div style={{ fontSize: 18 * fs, fontWeight: 700, color: "#0F172A", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{tile.v}</div>
                    </div>
                  ))}
                </div>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#334155", marginBottom: 8 }}>Denials by payer</div>
                <div style={{ display: "grid", gap: 7 }}>
                  {sampleDenials.map((d, i) => (
                    <div key={d.payer} style={{ display: "grid", gridTemplateColumns: "64px 1fr 30px", alignItems: "center", gap: 8, fontSize: 13 }}>
                      <span style={{ color: "#475569" }}>{d.payer}</span>
                      <span style={{ height: 12, borderRadius: 3, background: "#E2E8F0", overflow: "hidden" }}>
                        <span className="bolt-anim" style={{ display: "block", height: "100%", width: `${(d.n / 42) * 100}%`, background: i === 0 ? "#2563EB" : "#60A5FA", transformOrigin: "left center", animation: `boltGrowX 0.7s cubic-bezier(.2,.7,.2,1) ${0.6 + i * 0.09}s both` }} />
                      </span>
                      <span style={{ color: "#0F172A", fontWeight: 600, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{d.n}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginTop: 16, minHeight: 44 }}>
        <p aria-live="polite" style={{ margin: 0, fontSize: 15 * fs, color: done ? BOLT_COLOR : "#D0DAE6", fontWeight: done ? 700 : 400 }}>
          {done ? "Built and in review. A plain-English request became a working app and a pull request." : started ? "Claude Code is building from a plain-English request" : "One request in plain English. Claude Code does the build."}
        </p>
        {done && onShip && (
          <BoltButton onClick={onShip} className="bolt-anim" style={{ background: BOLT_COLOR, color: "#0B1A33", borderColor: BOLT_COLOR, animation: "boltPop 0.45s ease-out both" }}><span>Ship this app</span><BoltIcon kind="arrow" /></BoltButton>
        )}
      </div>
    </Card>
  );
}

// ---- Proof: real growth and snapshot figures from the Bolt briefing (as of Sep 22, 2026) ----
const proofMilestones: { day: string; date: string; title: string; detail: string; burst?: boolean; now?: boolean }[] = [
  { day: "Day 0", date: "Apr 12", title: "Platform born", detail: "Contracts · shell · core services" },
  { day: "Day 36", date: "May 18", title: "Meridian", detail: "2nd business domain" },
  { day: "Day 66", date: "Jun 17", title: "Infrastructure", detail: "Terraform IaC formalized" },
  { day: "Day 94", date: "Jul 15", title: "Nova", detail: "3rd business domain" },
  { day: "Days 119–127", date: "Aug 9–17", title: "SavingsIQ · RetentionIQ · " + PRACTICE_NAME, detail: "Three domains in nine days", burst: true },
  { day: "Day 163", date: "Sep 22", title: "9 applications", detail: "Production hardening", now: true },
];

function BoltProofTimeline({ big = false }: { big?: boolean }) {
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.3);
  const n = proofMilestones.length;
  const dur = 2.8;
  const seg = dur / (n - 1) / 2;
  const at = (pos: number) => 0.2 + (pos / (n - 1)) * dur;
  const segStyle = (start: number): React.CSSProperties => ({ position: "absolute", top: 0, bottom: 0, left: 0, right: 0, background: BOLT_COLOR, transformOrigin: "left center", transform: inView ? "scaleX(1)" : "scaleX(0)", transition: `transform ${seg}s linear ${start}s` });
  return (
    <div ref={ref} style={{ overflowX: "auto", paddingBottom: 4 }}>
      <ol aria-label="Bolt growth timeline, April to September 2026" style={{ listStyle: "none", margin: 0, padding: 0, minWidth: 760, display: "grid", gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
        {proofMilestones.map((m, i) => {
          const color = m.now ? "#F59E0B" : BOLT_COLOR;
          const lit = at(i);
          const dot = (size: number, key: string, delay: number) => (
            <span key={key} className="bolt-anim" style={{ width: size, height: size, boxSizing: "border-box", borderRadius: "50%", background: color, border: "3px solid #0B1A33", boxShadow: `0 0 0 2px ${color}, 0 0 14px ${color}88`, flexShrink: 0, ...(inView ? { animation: `boltPop 0.5s ease-out ${delay}s both${m.now ? `, boltFlash 1.4s ease-out ${delay + 0.5}s 3` : ""}` } : { opacity: 0 }) }} />
          );
          return (
            <li key={m.day} style={{ textAlign: "center", padding: "0 6px" }}>
              <p className="bolt-anim" style={{ margin: 0, fontFamily: MONO, fontSize: big ? 15 : 13, fontWeight: 700, letterSpacing: 0.4, color, whiteSpace: "nowrap", ...(inView ? { animation: `boltIn 0.4s ease-out ${lit}s both` } : { opacity: 0 }) }}>{m.day}</p>
              <p className="bolt-anim" style={{ margin: "2px 0 0", fontFamily: MONO, fontSize: big ? 14 : 12.5, color: "#B8C8DA", ...(inView ? { animation: `boltIn 0.4s ease-out ${lit}s both` } : { opacity: 0 }) }}>{m.date}</p>
              <div style={{ position: "relative", height: 28, margin: "10px 0 12px", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                {i > 0 && <span aria-hidden="true" style={{ position: "absolute", left: 0, right: "50%", top: 12.5, height: 3, background: "rgba(184,200,218,0.15)", overflow: "hidden" }}><span className="bolt-anim" style={segStyle(at(i - 0.5))} /></span>}
                {i < n - 1 && <span aria-hidden="true" style={{ position: "absolute", left: "50%", right: 0, top: 12.5, height: 3, background: "rgba(184,200,218,0.15)", overflow: "hidden" }}><span className="bolt-anim" style={segStyle(lit)} /></span>}
                <span style={{ position: "relative", display: "inline-flex", gap: 6, alignItems: "center", background: "transparent" }}>
                  {m.burst ? [0, 1, 2].map((k) => dot(14, String(k), lit + k * 0.18)) : dot(m.now ? 24 : 18, "d", lit)}
                </span>
              </div>
              <p className="bolt-anim" style={{ margin: 0, fontSize: big ? 18 : 16, fontWeight: 700, color: "#FFFFFF", lineHeight: 1.3, ...(inView ? { animation: `boltIn 0.45s ease-out ${lit + 0.1}s both` } : { opacity: 0 }) }}>{m.title}</p>
              <p className="bolt-anim" style={{ margin: "4px 0 0", fontSize: big ? 15 : 14, color: "#B8C8DA", lineHeight: 1.4, ...(inView ? { animation: `boltIn 0.45s ease-out ${lit + 0.15}s both` } : { opacity: 0 }) }}>{m.detail}</p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function BoltSnapshot({ big = false, tilesOnly = false, cardsOnly = false }: { big?: boolean; tilesOnly?: boolean; cardsOnly?: boolean }) {
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.25);
  const p = useCountUp(inView, 1700);
  const fmt = (v: number) => Math.round(v * p).toLocaleString("en-US");
  const tiles: { icon: BoltGlyph; shown: string; final: string; label: string }[] = [
    { icon: "app", shown: fmt(9), final: "9", label: "Applications" },
    { icon: "list", shown: fmt(74), final: "74", label: "Features" },
    { icon: "link", shown: fmt(392), final: "392", label: "API endpoints" },
    { icon: "code", shown: "~" + fmt(613) + "K", final: "~613K", label: "Lines of code" },
    { icon: "commit", shown: fmt(5279), final: "5,279", label: "Commits" },
  ];
  return (
    <div ref={ref}>
      {!cardsOnly && <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${big ? 180 : 160}px), 1fr))`, gap: 12 }}>
        {tiles.map((t) => (
          <li key={t.label} style={{ background: "rgba(16,34,66,0.6)", border: "1px solid rgba(45,212,191,0.25)", borderRadius: 12, padding: big ? "20px 22px" : "18px 20px" }}>
            <span aria-hidden="true" style={{ display: "inline-flex", width: 38, height: 38, borderRadius: "50%", alignItems: "center", justifyContent: "center", background: "rgba(45,212,191,0.12)", border: "1px solid rgba(45,212,191,0.35)" }}><BoltGlyphIcon kind={t.icon} size={19} /></span>
            <span style={srOnly}>{t.final + " " + t.label}</span>
            <p aria-hidden="true" style={{ margin: "12px 0 2px", fontSize: big ? 38 : 32, fontWeight: 700, letterSpacing: -0.6, color: "#FFFFFF", lineHeight: 1.1, fontVariantNumeric: "tabular-nums" }}>{t.shown}</p>
            <p aria-hidden="true" style={{ margin: 0, fontSize: big ? 17 : 15, color: "#B8C8DA" }}>{t.label}</p>
          </li>
        ))}
      </ul>}
      {!tilesOnly && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 380px), 1fr))", gap: 12, marginTop: cardsOnly ? 0 : 12 }}>
          <div style={{ background: "rgba(16,34,66,0.6)", border: "1px solid rgba(184,200,218,0.2)", borderRadius: 12, padding: "22px 24px" }}>
            <p style={{ margin: 0, fontFamily: MONO, fontSize: 13, fontWeight: 600, letterSpacing: 1.2, textTransform: "uppercase", color: BOLT_COLOR }}>{"Contribution concentration"}</p>
            <div style={{ display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap", marginTop: 10 }}>
              <span style={srOnly}>{"90% of platform and application delivery was produced by 3 engineers. 13 engineers contributed overall."}</span>
              <span aria-hidden="true" style={{ fontSize: 56, fontWeight: 700, color: "#F59E0B", letterSpacing: -1, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{Math.round(90 * p) + "%"}</span>
              <span aria-hidden="true" style={{ flex: "1 1 200px", fontSize: 16, color: "#E2EAF2", lineHeight: 1.5 }}>{"of platform and application delivery was produced by 3 engineers"}</span>
            </div>
            <div aria-hidden="true" style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 16, paddingTop: 14, borderTop: "1px solid rgba(184,200,218,0.16)", alignItems: "center" }}>
              {Array.from({ length: 13 }, (_, k) => (
                <span key={k} className="bolt-anim" style={{ display: "inline-flex", width: 30, height: 30, borderRadius: "50%", alignItems: "center", justifyContent: "center", background: k < 3 ? "rgba(245,158,11,0.18)" : "rgba(184,200,218,0.06)", border: `1px solid ${k < 3 ? "#F59E0B" : "rgba(184,200,218,0.22)"}`, boxShadow: k < 3 && inView ? "0 0 12px rgba(245,158,11,0.45)" : "none", transition: `box-shadow 0.6s ease ${1.6 + k * 0.1}s`, ...(inView ? { animation: `boltPop 0.4s ease-out ${0.2 + k * 0.06}s both` } : { opacity: 0 }) }}>
                  <BoltGlyphIcon kind="person" size={16} color={k < 3 ? "#F59E0B" : "#7F93AE"} />
                </span>
              ))}
              <span style={{ marginLeft: 6, fontSize: 14, color: "#B8C8DA" }}>{"13 engineers contributed overall"}</span>
            </div>
          </div>
          <div style={{ background: "linear-gradient(160deg, rgba(45,212,191,0.10), rgba(16,34,66,0.7))", border: `1px solid ${BOLT_COLOR}55`, borderRadius: 12, padding: "22px 24px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <p style={{ margin: 0, fontFamily: MONO, fontSize: 13, fontWeight: 600, letterSpacing: 1.2, textTransform: "uppercase", color: BOLT_COLOR }}>{"The takeaway"}</p>
            <p style={{ margin: "10px 0 0", fontSize: 22, fontWeight: 700, color: "#FFFFFF", lineHeight: 1.3 }}>{"Bolt is no longer a prototype."}</p>
            <p style={{ margin: "8px 0 0", fontSize: 16, color: "#D0DAE6", lineHeight: 1.6 }}>{"A multi-application platform entering production hardening. As it scales, the priority shifts from creation to reliability."}</p>
          </div>
        </div>
      )}
      <p style={{ margin: "10px 0 0", fontSize: 13, color: "#7F93AE" }}>{"As of September 22, 2026 · ~1,008 merged pull requests"}</p>
    </div>
  );
}

// ---- The harness is the product ----
const harnessLayers = ["Architecture", "Frontend", "API", "Domain services", "Domain databases", "Security + RBAC", "Quality + V&V", "Logging + audit"];
const harnessProps: { label: string; icon: BoltGlyph }[] = [
  { label: "Consistent", icon: "check" },
  { label: "Secure", icon: "shield" },
  { label: "Observable", icon: "eye" },
  { label: "Repeatable", icon: "repeat" },
];

function BoltHarness({ hideIntro = false }: { hideIntro?: boolean }) {
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.3);
  const arrow = (
    <span aria-hidden="true" className="bolt-harness-arrow" style={{ alignSelf: "center", display: "inline-flex", width: 30, height: 30, borderRadius: "50%", alignItems: "center", justifyContent: "center", background: "rgba(45,212,191,0.12)", border: "1px solid rgba(45,212,191,0.4)" }}>
      <svg className="bolt-anim" width="16" height="16" viewBox="0 0 24 24" style={{ animation: inView ? "boltPulse 1.6s ease-in-out infinite" : undefined }}><path d="M4 12h16m-6-6 6 6-6 6" fill="none" stroke={BOLT_COLOR} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </span>
  );
  return (
    <div ref={ref}>
      <div style={hideIntro ? srOnly : { marginBottom: 16 }}>
        <h3 style={{ margin: 0, fontSize: 20, color: "#FFFFFF" }}>The harness is the product</h3>
        <p style={{ margin: "6px 0 0", fontSize: 16, color: "#D0DAE6", lineHeight: 1.55, maxWidth: 820 }}>{"Every app inherits the same enterprise layers by default, so builders start from governed software, not a blank page."}</p>
      </div>
      <div className="bolt-harness" style={{ display: "grid", gridTemplateColumns: "minmax(120px, 0.75fr) auto minmax(0, 3.2fr) auto minmax(120px, 0.75fr)", gap: 12, alignItems: "stretch" }}>
        <div style={{ background: "#071226", border: "1px solid rgba(184,200,218,0.25)", borderRadius: 12, padding: 16, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, textAlign: "center" }}>
          <span aria-hidden="true" style={{ display: "inline-flex", width: 46, height: 46, borderRadius: "50%", alignItems: "center", justifyContent: "center", background: "rgba(45,212,191,0.18)" }}><BoltGlyphIcon kind="target" size={24} /></span>
          <span style={{ fontSize: 16, fontWeight: 700, color: "#FFFFFF", lineHeight: 1.25 }}>Human intent</span>
          <span style={{ fontSize: 13, color: "#B8C8DA", lineHeight: 1.35 }}>A request in plain English</span>
        </div>
        {arrow}
        <ul aria-label="Harness layers every app inherits" className="bolt-harness-grid" style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 8 }}>
          {harnessLayers.map((layer, i) => (
            <li key={layer} className="bolt-anim" style={{ display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", minHeight: 58, padding: "8px 10px", borderRadius: 10, background: "rgba(45,212,191,0.07)", border: "1px solid rgba(45,212,191,0.25)", fontSize: 15, fontWeight: 600, color: "#E2EAF2", lineHeight: 1.3, ...(inView ? { animation: `boltIn 0.4s ease-out ${i * 0.06}s both, boltTileGlow 4.8s ease-in-out ${0.8 + i * 0.3}s infinite` } : { opacity: 0 }) }}>{layer}</li>
          ))}
        </ul>
        {arrow}
        <div style={{ background: "linear-gradient(160deg, rgba(245,158,11,0.28), rgba(245,158,11,0.12))", border: "1px solid rgba(245,158,11,0.6)", borderRadius: 12, padding: 16, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, textAlign: "center" }}>
          <span aria-hidden="true" style={{ display: "inline-flex", width: 46, height: 46, borderRadius: "50%", alignItems: "center", justifyContent: "center", background: "#0B1A33" }}><BoltGlyphIcon kind="box" size={24} color="#FBBF24" /></span>
          <span style={{ fontSize: 16, fontWeight: 700, color: "#FFFFFF", lineHeight: 1.25 }}>Enterprise software</span>
          <span style={{ fontSize: 13, color: "#FDE68A", lineHeight: 1.35 }}>Governed by default</span>
        </div>
      </div>
      <ul style={{ listStyle: "none", margin: "12px 0 0", padding: 0, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 170px), 1fr))", gap: 10 }}>
        {harnessProps.map((prop, i) => (
          <li key={prop.label} className="bolt-anim" style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderRadius: 10, background: "rgba(16,34,66,0.6)", border: "1px solid rgba(184,200,218,0.2)", fontSize: 17, fontWeight: 700, color: "#FFFFFF", ...(inView ? { animation: `boltPop 0.45s ease-out ${0.7 + i * 0.12}s both` } : { opacity: 0 }) }}>
            <span aria-hidden="true" style={{ display: "inline-flex", width: 34, height: 34, borderRadius: "50%", alignItems: "center", justifyContent: "center", background: "rgba(45,212,191,0.14)" }}><BoltGlyphIcon kind={prop.icon} size={18} /></span>
            {prop.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---- What comes next: extending intent beyond the application layer ----
const harnessToday = ["Architecture", "Frontend", "APIs", "Domain services", "Domain data", "Security + RBAC", "Quality", "Logging + audit"];
const harnessNext: { label: string; icon: BoltGlyph }[] = [
  { label: "Infrastructure", icon: "server" },
  { label: "Data platform", icon: "db" },
  { label: "SRE + observability", icon: "pulse" },
  { label: "Release automation", icon: "repeat" },
  { label: "Resilience + DR", icon: "shield" },
  { label: "Continuous controls", icon: "sliders" },
];
const intentStages = [
  { label: "Application intent", when: "Today", color: BOLT_COLOR },
  { label: "System intent", when: "Next", color: "#F59E0B" },
  { label: "Operational intent", when: "Future", color: "#93C5FD" },
];

function BoltNext({ big = false }: { big?: boolean }) {
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.3);
  const fs = big ? 1.12 : 1;
  const chip = (text: string, color: string) => <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: 0.6, textTransform: "uppercase", color, border: `1px solid ${color}88`, borderRadius: 5, padding: "2px 8px" }}>{text}</span>;
  return (
    <div ref={ref}>
      <div className="bolt-next" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto minmax(0, 1.15fr)", gap: 16, alignItems: "stretch" }}>
        <div style={{ background: "rgba(16,34,66,0.6)", border: "1px solid rgba(184,200,218,0.2)", borderRadius: 14, padding: "22px 24px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 14 }}>
            <h3 style={{ margin: 0, fontSize: 18 * fs, color: "#FFFFFF" }}>Harness layers today</h3>{chip("In use", BOLT_COLOR)}
          </div>
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "10px 14px" }}>
            {harnessToday.map((layer) => (
              <li key={layer} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 15 * fs, color: "#D0DAE6" }}>
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" style={{ flexShrink: 0 }}><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke={BOLT_COLOR} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>{layer}
              </li>
            ))}
          </ul>
        </div>
        <span aria-hidden="true" className="bolt-harness-arrow" style={{ alignSelf: "center", display: "inline-flex", width: 40, height: 40, borderRadius: "50%", alignItems: "center", justifyContent: "center", background: "#071226", border: `1px solid ${BOLT_COLOR}88` }}>
          <svg width="18" height="18" viewBox="0 0 24 24"><path d="M4 12h16m-6-6 6 6-6 6" fill="none" stroke={BOLT_COLOR} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
        <div style={{ background: "linear-gradient(160deg, rgba(45,212,191,0.10), #071226)", border: `1px solid ${BOLT_COLOR}55`, borderRadius: 14, padding: "22px 24px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 14 }}>
            <h3 style={{ margin: 0, fontSize: 18 * fs, color: "#FFFFFF" }}>Harness layers next</h3>{chip("Roadmap", "#FBBF24")}
          </div>
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 210px), 1fr))", gap: 10 }}>
            {harnessNext.map((item, i) => (
              <li key={item.label} className="bolt-anim" style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", borderRadius: 10, background: "rgba(45,212,191,0.06)", border: "1px solid rgba(45,212,191,0.22)", fontSize: 16 * fs, fontWeight: 600, color: "#FFFFFF", ...(inView ? { animation: `boltRise 0.55s cubic-bezier(.2,.7,.2,1) ${0.3 + i * 0.15}s both` } : { opacity: 0 }) }}>
                <span aria-hidden="true" style={{ display: "inline-flex", width: 32, height: 32, flexShrink: 0, borderRadius: "50%", alignItems: "center", justifyContent: "center", background: "rgba(45,212,191,0.18)" }}><BoltGlyphIcon kind={item.icon} size={17} /></span>
                {item.label}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div style={{ position: "relative", marginTop: 28, padding: "0 4%" }}>
        <div aria-hidden="true" style={{ position: "absolute", left: "19.3%", right: "19.3%", top: 11, height: 3, borderRadius: 2, background: "rgba(184,200,218,0.15)", overflow: "hidden" }}>
          <span className="bolt-anim" style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "100%", background: `linear-gradient(90deg, ${BOLT_COLOR}, #F59E0B 50%, rgba(147,197,253,0.4))`, transformOrigin: "left center", transform: inView ? "scaleX(1)" : "scaleX(0)", transition: "transform 2.2s cubic-bezier(.4,0,.2,1) 1.2s" }} />
        </div>
        <ol aria-label="Progression of intent" style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", position: "relative" }}>
          {intentStages.map((s, i) => (
            <li key={s.label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, textAlign: "center" }}>
              <span aria-hidden="true" className="bolt-anim" style={{ width: 24, height: 24, boxSizing: "border-box", borderRadius: "50%", background: i === 2 ? "#0B1A33" : s.color, border: `3px solid ${i === 2 ? s.color : "#0B1A33"}`, boxShadow: `0 0 0 2px ${s.color}${i === 2 ? "55" : ""}, 0 0 14px ${s.color}66`, ...(inView ? { animation: `boltPop 0.45s ease-out ${1.2 + i * 1.0}s both` } : { opacity: 0 }) }} />
              <span style={{ fontSize: 16 * fs, fontWeight: 700, color: "#FFFFFF" }}>{s.label}</span>
              <span style={{ fontFamily: MONO, fontSize: 12.5, fontWeight: 600, letterSpacing: 0.8, textTransform: "uppercase", color: s.color }}>{s.when}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

// Certification track: seal + module cards. In presenter mode the seal fills itself.
function BoltBuilders({ autoFill = false }: { autoFill?: boolean }) {
  const [activeModule, setActiveModule] = useState<number | null>(null);
  const [visitedModules, setVisitedModules] = useState<number[]>([]);
  const idp = autoFill ? "p-" : "";
  useEffect(() => {
    if (!autoFill) return;
    let i = 0;
    const id = window.setInterval(() => { i += 1; setVisitedModules((v) => Array.from(new Set([...v, ...[0, 1, 2, 3].slice(0, i)]))); if (i >= 4) window.clearInterval(id); }, prefersReducedMotion() ? 10 : 550);
    return () => window.clearInterval(id);
  }, [autoFill]);
  return (
        <div style={{ display: "flex", gap: 28, flexWrap: "wrap", alignItems: "flex-start" }}>
        <div style={{ flex: "0 0 auto", margin: "0 auto", paddingTop: 4 }}><BoltBuilderSeal visited={visitedModules} /></div>
        <ol style={{ flex: "1 1 600px", listStyle: "none", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 185px), 1fr))", gap: 12, margin: 0, padding: 0, alignItems: "start" }}>
          {boltCertModules.map((module, index) => {
            const expanded = activeModule === index;
            return (
              <li key={module.id} style={{ background: "rgba(16,34,66,0.6)", border: `1px solid ${expanded ? BOLT_COLOR : "rgba(184,200,218,0.3)"}`, borderRadius: 10 }}>
                <BoltButton id={`${idp}bolt-module-${module.id}`} aria-expanded={expanded} aria-controls={`${idp}bolt-module-${module.id}-skills`} onClick={() => { setActiveModule(expanded ? null : index); setVisitedModules((v) => v.includes(index) ? v : [...v, index]); }} style={{ width: "100%", minHeight: 174, border: "none", padding: 20, background: expanded ? "rgba(45,212,191,0.08)" : "transparent", display: "flex", flexDirection: "column", alignItems: "stretch", gap: 12 }}>
                  <span style={{ color: BOLT_COLOR, fontSize: 24, fontFamily: "'JetBrains Mono', monospace", fontWeight: 500 }}>{"0" + (index + 1)}</span>
                  <span style={{ fontSize: 18, color: "#FFFFFF", flex: 1 }}>{module.title}</span>
                  <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", color: "#B8C8DA", fontSize: 16, fontWeight: 400 }}><span>{(expanded ? "Hide " : "View ") + module.skills.length + " skills"}</span><BoltIcon expanded={expanded} /></span>
                </BoltButton>
                <div id={`${idp}bolt-module-${module.id}-skills`} role="region" aria-labelledby={`${idp}bolt-module-${module.id}`} hidden={!expanded} style={{ padding: "0 20px 20px" }}><ul style={{ borderTop: "1px solid rgba(184,200,218,0.2)", padding: "16px 0 0 18px", margin: 0, display: "grid", gap: 12 }}>{module.skills.map((skill) => <li key={skill} style={{ fontSize: 16, lineHeight: 1.5, color: "#E2EAF2" }}>{skill}</li>)}</ul></div>
              </li>
            );
          })}
        </ol>
        </div>
  );
}

// ---- EOT AIM 28 deck (Jan 5): scene bodies. The scenes themselves are assembled in BoltPresenter (eotScenes). ----
const EOT_ORANGE = "#F59E0B";
const eotSteps: { name: string; tag: string; text: string }[] = [
  { name: "Describe", tag: "Business-led", text: "The business owner closest to the customer problem defines the need." },
  { name: "Prototype", tag: "AI-powered", text: "Subject matter experts prototype on Bolt with Claude Code, on governed data." },
  { name: "Build", tag: "McKesson-governed", text: "Provider Technology takes it to production, with security, user access and audit built in." },
];

// White payoff panel (orange rule) or navy closing panel used at the foot of the EOT scenes
function EotBar({ text, tone = "navy", style }: { text: string; tone?: "white" | "navy"; style?: React.CSSProperties }) {
  const white = tone === "white";
  return (
    <p style={{ margin: 0, padding: white ? "13px 24px" : "12px 24px", borderRadius: 12, fontSize: 22, fontWeight: 700, lineHeight: "30px", color: white ? "#0B1A33" : "#FFFFFF", background: white ? "#FFFFFF" : "#0F2A52", border: white ? "none" : "1px solid #B8C8DA33", borderLeft: white ? `4px solid ${EOT_ORANGE}` : `4px solid ${BOLT_COLOR}`, ...style }}>{text}</p>
  );
}

const eotOutcomes: { head: string; sub: string }[] = [
  { head: "Weeks, not months", sub: "Idea to working prototype, without the funding cycle" },
  { head: "Built by the experts", sub: "Subject matter experts build; engineering takes it to production" },
  { head: "No incremental capital", sub: "Built within this year's existing budget" },
];

// Scene 3: Nova bid comparison. Illustrative figures; totals, advantage and percentage are derived from the rows.
const NOVA_SPEND = 48000000;
const novaBidRows: { category: string; competitor: number; mckesson: number }[] = [
  { category: "Invoice discounts", competitor: 620000, mckesson: 640000 },
  { category: "Rebates", competitor: 410000, mckesson: 520000 },
  { category: "One-time rebate", competitor: 0, mckesson: 60000 },
  { category: "GPO and other value", competitor: 150000, mckesson: 200000 },
];
const eotUsd = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

// compact: the closed-card preview (tighter tiles, no hover). Every block carries data-eot-cut so a preview can end on a block boundary.
function NovaBidPanel({ compact = false }: { compact?: boolean }) {
  const [hover, setHover] = useState<number | null>(null);
  const competitor = novaBidRows.reduce((t, r) => t + r.competitor, 0);
  const mckesson = novaBidRows.reduce((t, r) => t + r.mckesson, 0);
  const advantage = mckesson - competitor;
  const pctOfSpend = ((advantage / NOVA_SPEND) * 100).toFixed(2) + "%";
  const tiles = [
    { l: "Annual spend", v: "$" + (NOVA_SPEND / 1000000).toFixed(1) + "M", sub: "" },
    { l: "Competitor package", v: eotUsd(competitor), sub: "" },
    { l: "McKesson package", v: eotUsd(mckesson), sub: "" },
    { l: "Savings advantage", v: eotUsd(advantage), sub: "(" + pctOfSpend + " of spend)" },
  ];
  const cell: React.CSSProperties = { padding: "10px 18px", fontSize: 18, lineHeight: "24px", textAlign: "right", fontVariantNumeric: "tabular-nums" };
  const head: React.CSSProperties = { ...cell, fontSize: 16, lineHeight: "22px", fontWeight: 700, color: "#334155" };
  const hov = (i: number) => (compact ? {} : { onMouseEnter: () => setHover(i), onMouseLeave: () => setHover(null) });
  return (
    <div data-nova-panel style={{ borderRadius: 12, overflow: "hidden", background: "#F8FAFC", color: "#0F172A" }}>
      <div data-eot-cut style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "12px 18px", background: "#0F2A52", color: "#FFFFFF" }}>
        <span style={{ fontSize: 18, lineHeight: "24px", fontWeight: 700 }}>{"Nova analysis result · Sample Oncology Practice"}</span>
        <span style={{ fontFamily: MONO, fontSize: 16, lineHeight: "20px", fontWeight: 600, letterSpacing: 0.5, color: "#0F2A52", background: "#E6F0F5", borderRadius: 4, padding: "2px 9px", whiteSpace: "nowrap" }}>Illustrative data</span>
      </div>
      <div style={{ padding: compact ? "14px 14px 0" : 16 }}>
        <div data-eot-cut style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: compact ? 10 : 12, paddingBottom: 14 }}>
          {tiles.map((t, i) => (
            <div key={t.l} data-nova-tile style={{ background: i === 3 ? "#0F2A52" : "#FFFFFF", border: "1px solid " + (i === 3 ? "#0F2A52" : "#E2E8F0"), borderRadius: 8, padding: compact ? "10px 11px" : "10px 14px" }}>
              <div style={{ fontSize: 16, lineHeight: "21px", color: i === 3 ? "#D0DAE6" : "#475569", whiteSpace: "nowrap" }}>{t.l}</div>
              <div style={{ fontSize: i === 3 ? 32 : 26, lineHeight: i === 3 ? "38px" : "33px", fontWeight: 700, color: i === 3 ? "#FFFFFF" : "#0F172A", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap", letterSpacing: compact ? -0.4 : undefined }}>{t.v}</div>
              {t.sub && <div style={{ fontSize: 16, lineHeight: "21px", color: "#D0DAE6", whiteSpace: "nowrap" }}>{t.sub}</div>}
            </div>
          ))}
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse", background: "#FFFFFF", border: "1px solid #E2E8F0" }}>
          <thead>
            <tr data-eot-cut style={{ background: "#E2E8F0" }}>
              <th scope="col" style={{ ...head, textAlign: "left" }}>Category</th>
              <th scope="col" style={head}>Competitor offer</th>
              <th scope="col" style={head}>McKesson proposal</th>
            </tr>
          </thead>
          <tbody>
            {novaBidRows.map((r, i) => (
              <tr key={r.category} data-eot-cut data-nova-row {...hov(i)} style={{ background: hover === i ? "#DBEAFE" : "transparent", borderTop: "1px solid #E2E8F0" }}>
                <th scope="row" style={{ ...cell, textAlign: "left", fontWeight: 500 }}>{r.category}</th>
                <td style={cell}>{eotUsd(r.competitor)}</td>
                <td style={{ ...cell, fontWeight: 600 }}>{eotUsd(r.mckesson)}</td>
              </tr>
            ))}
            <tr data-eot-cut data-nova-total {...hov(99)} style={{ background: hover === 99 ? "#DBEAFE" : "#F1F5F9", borderTop: "2px solid #0F2A52" }}>
              <th scope="row" style={{ ...cell, textAlign: "left", fontWeight: 700 }}>Total savings</th>
              <td style={{ ...cell, fontWeight: 700 }}>{eotUsd(competitor)}</td>
              <td style={{ ...cell, fontWeight: 700 }}>{eotUsd(mckesson)}</td>
            </tr>
          </tbody>
        </table>
        {!compact && <div data-eot-cut />}
      </div>
    </div>
  );
}

type EotOpen = null | "nova" | "practice";
// Text runs: plain strings, or a run that must not wrap (nb), a strong outcome phrase, or a highlighted outcome phrase (hl)
type EotSeg = string | { t: string; k: "nb" | "strong" | "hl" };
const EOT_PHRASES = true;
// from: where the count-up starts. The 6 starts at 1 so the strip never reads "< 0".
const eotProofStats = [{ prefix: "", to: 9, from: 0, label: "applications" }, { prefix: "< ", to: 6, from: 1, label: "months, platform included" }, { prefix: "", to: 74, from: 0, label: "features delivered" }];
const EOT_COUNT = { start: 160, ms: 900 };
const eotProofCards: { id: "nova" | "practice"; name: string; tag: string; what: EotSeg[]; why: EotSeg[] }[] = [
  { id: "nova", name: "Nova", tag: "Pricing · Pilot",
    what: ["Takes a prospect's pricing from their current distributor, compares it with McKesson pricing and builds the proposal."],
    why: ["A ", { t: "two-to-four-week", k: "strong" }, " analysis now takes ", { t: "about a day", k: "hl" }, ", fast enough to win the customer."] },
  { id: "practice", name: PRACTICE_NAME, tag: "Customer engagement · Pilot",
    what: ["Pulls QBR data from eight to ten ", { t: "back-end", k: "nb" }, " systems automatically into one interactive dashboard, replacing the quarterly PowerPoint."],
    why: ["QBR prep that took ", { t: "four to eight hours per account", k: "hl" }, " becomes a review, so reps spend that time with the customer."] },
];

// Closed-card preview: the top of the real screen at zoom 1 and full card width, cut at the last block boundary that fits.
// No scaling, no fade; the instruction sits 12px above it and any spare height goes above the instruction.
function EotTopPreview({ instruction, children }: { instruction: string; children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [cut, setCut] = useState<number | null>(null);
  useLayoutEffect(() => {
    const o = box.current, c = inner.current;
    if (!o || !c) return;
    const calc = () => {
      const free = o.clientHeight;
      if (!free) return;
      const k = o.getBoundingClientRect().height / free || 1; // on-screen px per layout px (the deck is scaled)
      const top = c.getBoundingClientRect().top;
      const stops = Array.from(c.querySelectorAll("[data-eot-cut]")).map((el) => Math.round((el.getBoundingClientRect().bottom - top) / k));
      const best = Math.max(0, ...stops.filter((s) => s <= free - 32));
      setCut((prev) => (prev === best ? prev : best));
    };
    calc();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(calc) : null;
    ro?.observe(o);
    ro?.observe(c);
    return () => ro?.disconnect();
  }, []);
  return (
    <div ref={box} style={{ flex: "1 1 0", minHeight: 0, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <p data-eot-hint data-demo-control style={{ margin: "0 0 12px", fontSize: 16, lineHeight: "20px", fontWeight: 600, color: "#B8C8DA" }}>{instruction}</p>
      <div data-eot-clip data-eot-preview aria-hidden="true" inert style={{ flexShrink: 0, height: cut ?? 0, overflow: "hidden", borderRadius: 12, boxShadow: "0 0 0 1px #B8C8DA66", pointerEvents: "none", visibility: cut === null ? "hidden" : undefined }}>
        <div ref={inner}>{children}</div>
      </div>
    </div>
  );
}

// Expanded PracticeEdge frame: scrolls inside the card with two stops (overview, then both charts), each as tall as the frame
function EotScrollFrame({ label, still, children }: { label: string; still?: boolean; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [h, setH] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const calc = () => setH(el.clientHeight);
    calc();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(calc) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, []);
  return (
    <div ref={ref} className="eot-scroll" data-eot-scroll="" tabIndex={0} role="region" aria-label={label} onClick={(ev) => ev.stopPropagation()}
      style={{ position: "absolute", inset: 0, overflowX: "hidden", overflowY: still ? "hidden" : "scroll", scrollSnapType: "y proximity", borderRadius: 12, background: "#F8FAFC", boxShadow: "0 0 0 1px #B8C8DA66", cursor: "default", ["--eot-stop-h" as string]: h ? h + "px" : "100%" } as React.CSSProperties}>
      {children}
    </div>
  );
}

// Scene 3: proof stats and two pilot cards. A closed card shows the top of its real screen; opening one grows it from its own side
// over the row. Expansion state lives in the presenter so Escape can close the card before anything else.
function EotSolving({ open, onToggle, still = false }: { open: EotOpen; onToggle: (id: "nova" | "practice") => void; still?: boolean }) {
  const reduced = useEotReduced();
  const row = useRef<HTMLDivElement>(null);
  const [closing, setClosing] = useState<EotOpen>(null);
  const [settled, setSettled] = useState(reduced);
  const [prev, setPrev] = useState<EotOpen>(open);
  const back = useRef<EotOpen>(null);
  // Start the close animation in the same render the card closes, so the closed card never shows for a frame underneath
  if (prev !== open) {
    setPrev(open);
    if (!open && prev) { back.current = prev; if (!reduced) setClosing(prev); }
    else setClosing(null);
  }
  useEffect(() => {
    if (open) { if (!still) (row.current?.querySelector('[data-eot-card="open"] button') as HTMLElement | null)?.focus({ preventScroll: true }); return; }
    const id = window.setTimeout(() => setClosing(null), 200);
    return () => window.clearTimeout(id);
  }, [open, still]);
  const shown = open ?? closing;
  // Return focus to the card that was open, once it is back in the row
  useEffect(() => {
    if (shown || !back.current) return;
    (row.current?.querySelector(`[data-eot-card="closed"][data-eot-card-id="${back.current}"] button`) as HTMLElement | null)?.focus({ preventScroll: true });
    back.current = null;
  }, [shown]);
  useEffect(() => {
    if (reduced) { setSettled(true); return; }
    const id = window.setTimeout(() => setSettled(true), 700);
    return () => window.clearTimeout(id);
  }, [reduced]);
  // Stat strip count-up: one clock from scene entry, 0 to 1 over 900ms after 160ms. Final values at once under reduced motion and in print.
  const [count, setCount] = useState(reduced || still ? 1 : 0);
  useEffect(() => {
    if (reduced || still) { setCount(1); return; }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.max(0, Math.min(1, (now - start - EOT_COUNT.start) / EOT_COUNT.ms));
      setCount(p);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    setCount(0);
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced, still]);
  const seg = (s: EotSeg, i: number) => {
    if (typeof s === "string") return <React.Fragment key={i}>{s}</React.Fragment>;
    if (s.k === "nb" || !EOT_PHRASES) return <span key={i} style={{ whiteSpace: s.k === "nb" ? "nowrap" : undefined }}>{s.t}</span>;
    return <span key={i} className="bolt-anim" data-eot-phrase={s.k} style={{ whiteSpace: "nowrap", fontSize: 22, fontWeight: 700, color: "#FFFFFF", borderRadius: 4, padding: s.k === "hl" ? "0 4px" : 0, background: s.k === "hl" && settled ? "rgba(45,212,191,0.12)" : "transparent", transition: "background-color 350ms ease-out" }}>{s.t}</span>;
  };
  const label = (text: string) => <span style={{ display: "block", fontFamily: MONO, fontSize: 16, lineHeight: "20px", fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: BOLT_COLOR, marginBottom: 2 }}>{text}</span>;
  const body: React.CSSProperties = { display: "block", fontSize: 20, lineHeight: "28px", color: "#D0DAE6" };
  const tag = (text: string) => <span style={{ fontFamily: MONO, fontSize: 16, lineHeight: "20px", fontWeight: 600, letterSpacing: 0.4, textTransform: "uppercase", color: BOLT_COLOR, border: "1px solid rgba(45,212,191,0.45)", borderRadius: 6, padding: "3px 10px", whiteSpace: "nowrap" }}>{text}</span>;
  const btn: React.CSSProperties = { display: "block", fontFamily: "inherit", textAlign: "left", cursor: "pointer", background: "transparent", border: "none", padding: 0, color: "#FFFFFF" };
  const openCard = shown ? eotProofCards.find((c) => c.id === shown) : undefined;
  const left = shown === "nova";
  return (
    <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", gap: 18 }}>
      <div className="bolt-anim" style={{ ...EOT_SURFACE, height: 76, flexShrink: 0, display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", animation: "eotFade 200ms ease-out 160ms both" }}>
        {eotProofStats.map((st, i) => (
          <div key={st.label} data-eot-stat style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: 14, padding: "8px 20px", borderLeft: i ? "1px solid #B8C8DA33" : "none" }}>
            <span style={{ fontSize: 52, lineHeight: "57px", fontWeight: 700, color: BOLT_COLOR, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
              <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" }}>{st.prefix + st.to}</span>
              <span aria-hidden="true">{st.prefix}</span>
              {/* fixed-width slot sized by the final value, so the label never moves while the number counts */}
              <span aria-hidden="true" style={{ position: "relative", display: "inline-block" }}>
                <span style={{ visibility: "hidden" }}>{st.to}</span>
                <span data-eot-count style={{ position: "absolute", right: 0, top: 0 }}>{Math.round(st.from + (st.to - st.from) * eotEaseOut(count))}</span>
              </span>
            </span>
            <span style={{ fontSize: 22, lineHeight: "28px", fontWeight: 600, color: "#FFFFFF", whiteSpace: "nowrap" }}>{st.label}</span>
          </div>
        ))}
      </div>
      <div ref={row} data-eot-cardrow className="bolt-anim" style={{ position: "relative", flex: "1 1 0", minHeight: 0, display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gridTemplateRows: "minmax(0, 1fr)", gap: 18, animation: `eotIn 240ms ${EOT_EASE} 400ms both` }}>
        {eotProofCards.map((c) => {
          const self = shown === c.id, sibling = !!shown && !self;
          return (
            <div key={c.id} data-eot-card="closed" data-eot-card-id={c.id} inert={shown ? true : undefined} onClick={() => onToggle(c.id)} className="bolt-anim"
              style={{ ...EOT_SURFACE, minHeight: 0, minWidth: 0, padding: "20px 24px", display: "flex", flexDirection: "column", cursor: "pointer", visibility: self ? "hidden" : "visible", opacity: sibling && open ? 0 : 1, transition: "opacity 100ms ease-out" }}>
              <button type="button" aria-expanded={false} style={{ ...btn, flexShrink: 0 }}>
                <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 8 }}>
                  <span style={{ fontSize: 28, lineHeight: "34px", fontWeight: 700 }}>{c.name}</span>
                  {tag(c.tag)}
                </span>
                <span style={{ ...body, marginBottom: 10 }}>{label("What it does")}{c.what.map(seg)}</span>
                <span style={body}>{label("Why it matters")}{c.why.map(seg)}</span>
              </button>
              <EotTopPreview instruction="Select to open the live view">{c.id === "nova" ? <NovaBidPanel compact /> : <PracticeDashboard eot="closed" />}</EotTopPreview>
            </div>
          );
        })}
        {openCard && (
          <div key={openCard.id} data-eot-card="open" data-eot-card-id={openCard.id} onClick={() => onToggle(openCard.id)} className="bolt-anim"
            style={{ ...EOT_SURFACE, borderColor: BOLT_COLOR, position: "absolute", inset: 0, zIndex: 2, padding: "20px 24px", display: "flex", gap: 24, cursor: "pointer", animation: reduced ? undefined : open ? `${left ? "eotClipOpenL" : "eotClipOpenR"} 260ms ${EOT_EASE} both` : `${left ? "eotClipCloseL" : "eotClipCloseR"} 200ms ${EOT_EASE} both` }}>
            <button type="button" aria-expanded={true} style={{ ...btn, flex: "0 0 360px", alignSelf: "flex-start" }}>
              <span style={{ display: "block", fontSize: 28, lineHeight: "34px", fontWeight: 700 }}>{openCard.name}</span>
              <span style={{ display: "block", margin: "8px 0 14px" }}>{tag(openCard.tag)}</span>
              <span data-eot-hint data-demo-control style={{ display: "inline-flex", alignItems: "center", height: 44, boxSizing: "border-box", padding: "0 12px", border: "1px solid #B8C8DA66", borderRadius: 8, fontSize: 16, lineHeight: "20px", fontWeight: 600, color: "#D0DAE6", marginBottom: 18 }}>Select or press Esc to close</span>
              <span style={{ ...body, marginBottom: 18 }}>{label("What it does")}{openCard.what.map(seg)}</span>
              <span style={body}>{label("Why it matters")}{openCard.why.map(seg)}</span>
            </button>
            <div className="bolt-anim" style={{ flex: 1, minWidth: 0, minHeight: 0, position: "relative", display: "flex", animation: reduced ? undefined : "eotFade 140ms ease-out 120ms both" }}>
              {openCard.id === "practice" ? (
                <EotScrollFrame label={openCard.name + " dashboard, scrollable"} still={still}><PracticeDashboard eot="open" /></EotScrollFrame>
              ) : (
                <div style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center" }}>
                  <div onClick={(ev) => ev.stopPropagation()} style={{ width: "100%", cursor: "default", borderRadius: 12, boxShadow: "0 0 0 1px #B8C8DA66" }}><NovaBidPanel /></div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Scene 4: planned value by year, teams and what it takes to scale
// Planned value by year in $M, from the AIM28 dashboard (December 2026). The total and the bar heights are computed from these.
const eotValueYears = [{ fy: "FY27", m: 5, planned: false }, { fy: "FY28", m: 11, planned: true }];
const EOT_VALUE_SOURCE = "Source: AIM28 dashboard, December 2026.";
const eotTeams = ["Strategy", "USON", "Generics", "Business Development", "GPO", "Biologics/MID", "Sales Operations"];
const eotScaleNeeds = ["A larger bench of business-led builders", "Platform engineering and data capacity that keeps pace with demand", "A faster, standard path through governance to production"];

// ============================================================
// EOT AIM 28 deck: its own presenter, canvas and scene components. Nothing here is used by the other decks.
// ============================================================
const EOT_CSS = `
@keyframes eotIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
@keyframes eotPulseUp { 0% { opacity: 0; transform: translateY(0); } 30% { opacity: 0.9; } 100% { opacity: 0; transform: translateY(var(--eot-rise)); } }
@keyframes eotHalo { from { opacity: 0.45; } to { opacity: 0; } }
@keyframes eotClipOpenL { from { clip-path: inset(0 50.54% 0 0 round 12px); } to { clip-path: inset(0 0 0 0 round 12px); } }
@keyframes eotClipOpenR { from { clip-path: inset(0 0 0 50.54% round 12px); } to { clip-path: inset(0 0 0 0 round 12px); } }
@keyframes eotClipCloseL { from { clip-path: inset(0 0 0 0 round 12px); } to { clip-path: inset(0 50.54% 0 0 round 12px); } }
@keyframes eotClipCloseR { from { clip-path: inset(0 0 0 0 round 12px); } to { clip-path: inset(0 0 0 50.54% round 12px); } }
.eot-scroll::-webkit-scrollbar { width: 14px; }
.eot-scroll::-webkit-scrollbar-track { background: #E2E8F0; border-radius: 0 12px 12px 0; }
.eot-scroll::-webkit-scrollbar-thumb { background: #94A3B8; border-radius: 7px; border: 3px solid #E2E8F0; }
.eot-scroll:focus-visible { outline: 3px solid #FFFFFF; outline-offset: 3px; }
@keyframes eotFade { from { opacity: 0; } to { opacity: 1; } }
@keyframes eotGrowY { from { transform: scaleY(0); } to { transform: none; } }
[data-eot-motion="off"] .bolt-anim { animation: none !important; transition: none !important; }
@keyframes eotStamp { 0% { transform: rotate(-4deg) scale(1.6); opacity: 0; } 70% { transform: rotate(-4deg) scale(0.94); opacity: 1; } 100% { transform: rotate(-4deg) scale(1); opacity: 1; } }
`;
const EOT_EASE = "cubic-bezier(.2,.7,.2,1)";
// Shared entrance: a 6px settle with opacity over 240ms. Heading blocks start at 0, scene bodies at 80ms.
const eotEnter = (delayMs = 0, ms = 240): React.CSSProperties => ({ animation: `eotIn ${ms}ms ${EOT_EASE} ${delayMs}ms both` });
// One surface for every neutral EOT card
const EOT_SURFACE: React.CSSProperties = { background: "rgba(16,34,66,0.6)", border: "1px solid #B8C8DA33", borderRadius: 12, boxSizing: "border-box" };

// EOT deck motion setting: on or off, and on by default whatever the operating system prefers, so the deck plays the same
// on every presenting machine. ?motion=on|off in the URL wins over the stored choice; the choice is kept in localStorage.
type EotMotion = "on" | "off";
const EOT_MOTION_KEY = "eot-motion";
const eotMotionInitial = (): EotMotion => {
  if (typeof window === "undefined") return "on";
  const url = new URLSearchParams(window.location.search).get("motion");
  if (url === "on" || url === "off") return url;
  try {
    const stored = window.localStorage.getItem(EOT_MOTION_KEY);
    if (stored === "on" || stored === "off") return stored;
  } catch {
    // storage unavailable: animations stay on
  }
  return "on";
};
let eotMotionNow: EotMotion | null = null;
const eotMotionSubs = new Set<() => void>();
const getEotMotion = (): EotMotion => (eotMotionNow ??= eotMotionInitial());
const setEotMotion = (v: EotMotion) => {
  eotMotionNow = v;
  try { window.localStorage.setItem(EOT_MOTION_KEY, v); } catch { /* not persisted */ }
  eotMotionSubs.forEach((fn) => fn());
};
const subscribeEotMotion = (fn: () => void) => { eotMotionSubs.add(fn); return () => { eotMotionSubs.delete(fn); }; };
const useEotMotion = (): EotMotion => useSyncExternalStore(subscribeEotMotion, getEotMotion, () => "on" as EotMotion);

// End states for the EOT deck: always in the print view, otherwise only when the deck's motion setting is off.
// The operating system's reduced-motion preference is not read here.
function useEotReduced() {
  const motion = useEotMotion();
  return isPrintView() || motion === "off";
}

// One heading block on scenes 1 to 4: 112px tall, eyebrow 18/24, title 56/62, one line each
function EotHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="bolt-anim" data-eot-heading style={{ height: 112, flexShrink: 0, ...eotEnter(0) }}>
      <p style={{ margin: "0 0 10px", fontFamily: MONO, fontSize: 18, lineHeight: "24px", fontWeight: 600, letterSpacing: 1.4, textTransform: "uppercase", color: BOLT_COLOR, whiteSpace: "nowrap" }}>{eyebrow}</p>
      <h2 style={{ margin: 0, fontSize: 56, lineHeight: "62px", fontWeight: 700, letterSpacing: -1, color: "#FFFFFF", whiteSpace: "nowrap" }}>{title}</h2>
    </div>
  );
}

// EOT deck stage: lays a scene out on a fixed 1760 x 842 design canvas, then scales the canvas uniformly to fit the stage
// (up as well as down, capped at 2x) and centres it. With the 84px rails and 16px clearance, 842 is the height at which a
// 1920 x 1080 screen is filled in both directions. transform: scale inside a box sized to the scaled dimensions keeps
// pointer input mapped by the browser and leaves no scrollable overflow.
const EOT_CANVAS_W = 1760;
const EOT_CANVAS_H = 842;
const EOT_SIDE_CLEAR = 24;
const EOT_MAX_SCALE = 2;
function EotFitCanvas({ children }: { children: React.ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState({ s: 1, ready: false });
  useLayoutEffect(() => {
    const o = outer.current;
    if (!o) return;
    const calc = () => {
      const W = o.clientWidth, H = o.clientHeight;
      if (!W || !H) return;
      const s = Math.max(0.1, Math.min((W - 2 * EOT_SIDE_CLEAR) / EOT_CANVAS_W, (H - 16) / EOT_CANVAS_H, EOT_MAX_SCALE));
      setFit((prev) => (prev.ready && Math.abs(prev.s - s) < 0.0005 ? prev : { s, ready: true }));
    };
    calc();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(calc) : null;
    ro?.observe(o);
    window.addEventListener("resize", calc);
    document.addEventListener("fullscreenchange", calc);
    return () => { ro?.disconnect(); window.removeEventListener("resize", calc); document.removeEventListener("fullscreenchange", calc); };
  }, []);
  return (
    <div ref={outer} data-eot-fit={fit.s.toFixed(4)} style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
      <div data-eot-box style={{ position: "relative", flexShrink: 0, width: EOT_CANVAS_W * fit.s, height: EOT_CANVAS_H * fit.s, visibility: fit.ready ? "visible" : "hidden" }}>
        <div data-eot-canvas style={{ position: "absolute", left: 0, top: 0, width: EOT_CANVAS_W, boxSizing: "border-box", padding: "0 48px", transform: `scale(${fit.s})`, transformOrigin: "0 0" }}>
          <div data-eot-content style={{ height: EOT_CANVAS_H, display: "flex", flexDirection: "column" }}>{children}</div>
        </div>
      </div>
    </div>
  );
}

// Title scene stack: the Bolt hero stack redrawn for this deck. Blue data slab and cells, teal build layer, larger labels,
// a fixed glow and no recurring particles. Plain: the layers separate once, then hold. Assemble: they light and separate from the base up.
function EotStack({ width = 760, assemble = false }: { width?: number; assemble?: boolean }) {
  const reduced = useEotReduced();
  // stage 0: compressed. 1: Bolt Data lit. 2: Bolt Build separated and lit. 3: Applications out and lit.
  const [stage, setStage] = useState(reduced ? 3 : 0);
  useEffect(() => {
    if (reduced) { setStage(3); return; }
    setStage(0);
    const at = assemble ? [500, 950, 1400] : [360, 360, 360];
    const ids = at.map((ms, i) => window.setTimeout(() => setStage((v) => Math.max(v, i + 1)), ms));
    return () => ids.forEach((t) => window.clearTimeout(t));
  }, [reduced, assemble]);
  const cx = 112, w = 84, h = 34;
  const BLUE = "#60A5FA", TEAL = BOLT_COLOR;
  const slab = (y: number, color: string, t: number) => (
    <g>
      <polygon points={`${cx - w},${y} ${cx},${y + h} ${cx},${y + h + t} ${cx - w},${y + t}`} fill={color} fillOpacity={0.16} stroke={color} strokeOpacity={0.5} />
      <polygon points={`${cx},${y + h} ${cx + w},${y} ${cx + w},${y + t} ${cx},${y + h + t}`} fill={color} fillOpacity={0.26} stroke={color} strokeOpacity={0.5} />
      <polygon points={`${cx},${y - h} ${cx + w},${y} ${cx},${y + h} ${cx - w},${y}`} fill={color} fillOpacity={0.26} stroke={color} strokeWidth={1.6} />
    </g>
  );
  const face = (y: number) => `matrix(${w / 2}, ${h / 2}, ${-w / 2}, ${h / 2}, ${cx}, ${y})`;
  const cube = (x: number, y: number) => {
    const cw = 16, ch = 8, ct = 16;
    return (
      <g key={`${x}-${y}`}>
        <polygon points={`${x - cw},${y} ${x},${y + ch} ${x},${y + ch + ct} ${x - cw},${y + ct}`} fill="#3B82F6" fillOpacity={0.35} stroke="#3B82F6" />
        <polygon points={`${x},${y + ch} ${x + cw},${y} ${x + cw},${y + ct} ${x},${y + ch + ct}`} fill="#3B82F6" fillOpacity={0.55} stroke="#3B82F6" />
        <polygon points={`${x},${y - ch} ${x + cw},${y} ${x},${y + ch} ${x - cw},${y}`} fill="#93C5FD" fillOpacity={0.7} stroke="#3B82F6" />
      </g>
    );
  };
  // y: drawn position. end: resting offset once separated. packed: offset while compressed (assemble starts with Bolt Data already in place).
  const layers = [
    { id: "data", n: 1, y: 190, end: 20, packed: assemble ? 20 : 0, title: "Bolt Data", sub: "Governed data", color: BLUE },
    { id: "bolt", n: 2, y: 126, end: 0, packed: assemble ? 40 : 0, title: "Bolt Build", sub: "Build fast with AI", color: TEAL },
    { id: "apps", n: 3, y: 62, end: -22, packed: assemble ? 52 : 0, title: "Applications", sub: "Built by the business", color: BLUE },
  ];
  const move = `transform 480ms ${EOT_EASE}, opacity 480ms ${EOT_EASE}`;
  return (
    <svg role="img" aria-label="Applications built with Bolt Build, which runs on Bolt Data" data-eot-stack={stage} viewBox="22 2 326 266" style={{ width, height: "auto", display: "block", overflow: "visible" }}>
      <defs>
        <radialGradient id="eotStackGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={TEAL} stopOpacity={0.28} />
          <stop offset="100%" stopColor={TEAL} stopOpacity={0} />
        </radialGradient>
        <filter id="eotStackBlur" x="-60%" y="-120%" width="220%" height="340%"><feGaussianBlur stdDeviation="13" /></filter>
      </defs>
      <ellipse cx={112} cy={140} rx={108} ry={100} fill="url(#eotStackGlow)" opacity={0.55} />
      {layers.map((l) => {
        const out = assemble ? stage >= l.n : stage >= 1;
        const lit = assemble ? stage >= l.n : true;
        return (
          <g key={l.id}>
            {assemble && <ellipse className="bolt-anim" cx={cx} cy={l.y + l.end} rx={78} ry={30} fill={TEAL} filter="url(#eotStackBlur)" style={{ opacity: lit ? 0.25 : 0, transition: `opacity 480ms ${EOT_EASE}` }} />}
            <g className="bolt-anim" data-eot-layer={l.id} style={{ transform: `translateY(${out ? l.end : l.packed}px)`, opacity: lit ? 1 : 0.3, transition: move }}>
              {l.id === "apps" ? (
                <g>{cube(80, 54)}{cube(112, 40)}{cube(144, 54)}{cube(112, 68)}</g>
              ) : l.id === "bolt" ? (
                <g>
                  {slab(l.y, TEAL, 10)}
                  <g transform={face(l.y)}>
                    {["M -0.92 -0.32 H -0.42", "M 0.42 0.32 H 0.92", "M -0.32 0.92 V 0.42", "M 0.32 -0.92 V -0.42", "M -0.92 0.4 H -0.55 V 0.62", "M 0.92 -0.4 H 0.55 V -0.62"].map((d) => (
                      <path key={d} d={d} fill="none" stroke={TEAL} strokeOpacity={0.75} strokeWidth={1.1} vectorEffect="non-scaling-stroke" />
                    ))}
                    {[[-0.42, -0.32], [0.42, 0.32], [-0.32, 0.42], [0.32, -0.42], [-0.55, 0.62], [0.55, -0.62]].map(([u, v]) => <circle key={`${u}${v}`} cx={u} cy={v} r={0.05} fill={TEAL} />)}
                  </g>
                  <ellipse cx={cx} cy={l.y} rx={22} ry={9} fill={TEAL} fillOpacity={0.25} />
                  <g transform={`translate(${cx - 12.5}, ${l.y - 21}) scale(1.05)`}>
                    <path d="M13 2 4.5 13H12l-1 9 8.5-11H12l1-9Z" fill={TEAL} fillOpacity={0.9} stroke="#ECFEFF" strokeWidth={1.3} strokeLinejoin="round" />
                  </g>
                </g>
              ) : (
                <g>
                  {slab(l.y + 14, BLUE, 4)}{slab(l.y + 7, BLUE, 4)}{slab(l.y, BLUE, 4)}
                  <g transform={face(l.y)}>
                    {dataLayer.map((d, k) => {
                      const c = k % 4, r = Math.floor(k / 4);
                      return <rect key={d.id} x={-0.78 + c * 0.4} y={-0.42 + r * 0.46} width={0.3} height={0.36} rx={0.05} fill="#93C5FD" fillOpacity={(c + r) % 2 ? 0.65 : 0.35} stroke="#93C5FD" strokeWidth={0.8} vectorEffect="non-scaling-stroke" />;
                    })}
                  </g>
                </g>
              )}
            </g>
            <g className="bolt-anim" data-eot-layer-label={l.id} style={{ opacity: lit ? 1 : 0, transition: `opacity 300ms ease-out` }}>
              <line x1={cx + w + 4} y1={l.y + l.end} x2={212} y2={l.y + l.end} stroke={l.color} strokeOpacity={0.9} strokeDasharray="3 3" />
              <text x={218} y={l.y + l.end - 3} fontSize={12.9} fontWeight={700} fill="#FFFFFF" fontFamily="DM Sans, sans-serif">{l.title}</text>
              <text x={218} y={l.y + l.end + 12} fontSize={10.3} fill="#B8C8DA" fontFamily="DM Sans, sans-serif">{l.sub}</text>
            </g>
          </g>
        );
      })}
      {assemble && !reduced && [{ n: 2, from: 196, rise: -64 }, { n: 3, from: 118, rise: -70 }].map((pl) => stage >= pl.n && (
        <ellipse key={pl.n} className="bolt-anim" data-eot-pulse aria-hidden="true" cx={cx} cy={pl.from} rx={30} ry={11} fill={TEAL} filter="url(#eotStackBlur)" style={{ ["--eot-rise" as string]: pl.rise + "px", animation: `eotPulseUp 450ms ${EOT_EASE} both` } as React.CSSProperties} />
      ))}
    </svg>
  );
}

// Scene 1 schedule, in ms from scene entry. One clock drives the steps, request, log, app, chips, stamp and payoff bar,
// so a replay or a step click cancels and restarts all of them together.
const EOT_BUILD_GROW = 550;
const EOT_BUILD_T = (() => {
  const n = eotBuildContent.lines.length, chips = eotBuildContent.app.layers.length;
  const type0 = 600, typeEnd = type0 + eotBuildContent.prompt.length * 20;
  const log0 = typeEnd + 1800;
  const lineAt = (i: number) => log0 + i * 650;
  const build = lineAt(n - 1);
  const app = build + 300, rows = app + 240, bars = rows + 200;
  const grow = bars + 360;
  const chipAt = (i: number) => bars + 610 + EOT_BUILD_GROW + i * 350;
  const stamp = chipAt(chips - 1) + 500;
  const bar = stamp + 400;
  return { type0, typeEnd, log0, lineAt, build, app, rows, bars, grow, chipAt, stamp, bar, end: bar + 220 };
})();

// Scene 1: three steps on the left that light up in step with the build on the right, then the white payoff bar
function EotWhat() {
  const reduced = useEotReduced();
  const T = EOT_BUILD_T;
  const c = eotBuildContent, app = c.app;
  const [run, setRun] = useState({ n: 0, from: 0 });
  const [e, setE] = useState(reduced ? T.end : 0);
  useEffect(() => {
    if (reduced) { setE(T.end); return; }
    let raf = 0;
    const base = performance.now() - run.from;
    setE(run.from);
    const tick = (now: number) => { const v = now - base; setE(Math.min(v, T.end)); if (v < T.end) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, reduced, T]);
  const seek = (from: number) => setRun((r) => ({ n: r.n + 1, from }));
  const phase = e < T.type0 ? 0 : e < T.log0 ? 1 : e < T.build ? 2 : 3;
  const typing = e >= T.type0 && e < T.typeEnd;
  const typed = c.prompt.slice(0, Math.max(0, Math.min(c.prompt.length, Math.floor((e - T.type0) / 20))));
  const shown = c.lines.filter((_, i) => e >= T.lineAt(i));
  const appOn = e >= T.app, rowsOn = e >= T.rows, barsOn = e >= T.bars, stampOn = e >= T.stamp, barOn = e >= T.bar;
  const wide = EOT_BUILD_GROW > 0 && e >= T.grow;
  const log = wide ? shown.slice(-4) : shown;
  const maxUnits = Math.max(...app.rows.map((r) => r.units));
  const usdK = (n: number) => "$" + n + "K";
  const ring = (on: boolean) => ({ boxShadow: `inset 0 0 0 2px ${on && !reduced ? BOLT_COLOR : "transparent"}`, transition: "box-shadow 180ms ease-out" });
  const starts = [T.type0, T.log0, T.build];
  const th: React.CSSProperties = { padding: "5px 10px", fontSize: 16, lineHeight: "20px", fontWeight: 700, color: "#475569", textAlign: "right", borderBottom: "1px solid #CBD5E1" };
  const td: React.CSSProperties = { padding: wide ? "5px 10px 4px" : "6px 10px 5px", fontSize: wide ? 22 : 18, lineHeight: wide ? "26px" : "22px", textAlign: "right", fontVariantNumeric: "tabular-nums", borderBottom: "1px solid #E2E8F0", transition: `font-size 550ms ${EOT_EASE}, line-height 550ms ${EOT_EASE}` };
  return (
    <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
      <div style={{ display: "grid", gridTemplateColumns: "540px minmax(0, 1fr)", gap: 18, height: 658 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 18, minHeight: 0 }}>
          {eotSteps.map((st, i) => {
            const n = i + 1;
            const active = !reduced && n === phase, past = !reduced && n < phase, lit = reduced;
            return (
              <button key={st.name} type="button" data-eot-step={active || lit ? "lit" : past ? "half" : "dim"} onClick={() => seek(starts[i])} aria-label={`Step ${n}, ${st.name}. ${st.tag}. ${st.text} Select to replay from this step.`}
                className="bolt-anim" style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", justifyContent: "center", fontFamily: "inherit", textAlign: "left", cursor: "pointer", color: "#FFFFFF", borderRadius: 12, boxSizing: "border-box", padding: "20px 24px", border: `1px solid ${active || lit ? BOLT_COLOR : past ? "#2DD4BF66" : "#B8C8DA33"}`, background: active || lit ? "#2DD4BF29" : past ? "#2DD4BF0F" : "rgba(16,34,66,0.6)", boxShadow: active || lit ? `inset 0 0 0 1px ${BOLT_COLOR}${active ? ", 0 0 20px #2DD4BF1F" : ""}` : "none", transition: "background 180ms ease-out, border-color 180ms ease-out, box-shadow 180ms ease-out" }}>
                <span style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
                  <span style={{ fontSize: 28, lineHeight: "34px", fontWeight: 700 }}>{n + ". " + st.name}</span>
                  <span style={{ fontFamily: MONO, fontSize: 16, lineHeight: "20px", fontWeight: 600, letterSpacing: 0.8, textTransform: "uppercase", color: BOLT_COLOR, whiteSpace: "nowrap" }}>{st.tag}</span>
                </span>
                <span style={{ display: "block", marginTop: 8, fontSize: 20, lineHeight: "28px", color: "#D0DAE6", textWrap: "balance" }}>{st.text}</span>
              </button>
            );
          })}
        </div>
        <div data-eot-demo style={{ ...EOT_SURFACE, minWidth: 0, padding: "16px 18px", display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ height: 44, flexShrink: 0, display: "flex", gap: 16, alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <h3 style={{ margin: 0, fontSize: 22, lineHeight: "28px", color: "#FFFFFF" }}>Build an app</h3>
              <span style={{ fontSize: 16, lineHeight: "20px", fontWeight: 600, letterSpacing: 0.8, textTransform: "uppercase", color: "#93C5FD", border: "1px solid rgba(147,197,253,0.4)", borderRadius: 5, padding: "2px 8px", whiteSpace: "nowrap" }}>{"Illustrative · sped up"}</span>
            </div>
            {stampOn && <BoltButton data-demo-control onClick={() => seek(0)} style={{ background: "transparent" }}><span>Replay</span></BoltButton>}
          </div>
          <div style={{ height: 534, flexShrink: 0, display: "flex", gap: 16, minWidth: 0 }}>
            <div data-eot-term className="bolt-anim" style={{ flex: `0 0 ${wide ? 316 : 496}px`, minWidth: 0, boxSizing: "border-box", background: "#050D1C", border: "1px solid #B8C8DA33", borderRadius: 12, overflow: "hidden", display: "flex", flexDirection: "column", transition: `flex-basis 550ms ${EOT_EASE}` }}>
              <div aria-hidden="true" style={{ height: 40, flexShrink: 0, display: "flex", alignItems: "center", padding: "0 16px", borderBottom: "1px solid rgba(184,200,218,0.12)", background: "rgba(16,34,66,0.7)" }}>
                {!wide && [0, 1, 2].map((k) => <span key={k} style={{ width: 10, height: 10, marginRight: 7, borderRadius: "50%", background: "#7F93AE", opacity: 0.8, flexShrink: 0 }} />)}
                <span style={{ marginLeft: wide ? 0 : 8, fontFamily: MONO, fontSize: 16, lineHeight: "20px", color: "#9FB0C7", whiteSpace: "nowrap" }}>{c.windowTitle}</span>
              </div>
              <div style={{ flex: 1, minHeight: 0, padding: 8, fontFamily: MONO, fontSize: 16, lineHeight: "23px", color: "#D0DAE6", overflow: "hidden" }}>
                {e >= T.type0 && (
                  <p data-eot-request className="bolt-anim" style={{ margin: 0, padding: 8, borderRadius: 6, color: "#FFFFFF", fontWeight: 500, ...ring(phase === 1) }}>
                    <span style={{ color: BOLT_COLOR, fontWeight: 700 }}>{"> "}</span>{typed}
                    {typing && <span className="bolt-anim" style={{ display: "inline-block", width: 8, height: "1.05em", verticalAlign: "text-bottom", background: BOLT_COLOR, marginLeft: 2, animation: "boltBlink 1s steps(1) infinite" }} />}
                  </p>
                )}
                {shown.length > 0 && (
                  <div data-eot-log className="bolt-anim" style={{ marginTop: 4, padding: 8, borderRadius: 6, ...ring(phase === 2) }}>
                    {log.map((l) => (
                      <div key={run.n + l.text} data-eot-line className="bolt-anim" style={{ display: "flex", gap: 10, alignItems: "flex-start", animation: "eotFade 160ms ease-out both" }}>
                        <span aria-hidden="true" style={{ width: 16, height: 23, flexShrink: 0, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                          {l.kind === "ok" ? (
                            <svg width="14" height="14" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke={BOLT_COLOR} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
                          ) : l.kind === "add" ? (
                            <svg width="12" height="12" viewBox="0 0 24 24"><path d="M12 4v16M4 12h16" fill="none" stroke="#93C5FD" strokeWidth="3" strokeLinecap="round" /></svg>
                          ) : (
                            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#7F93AE" }} />
                          )}
                        </span>
                        <span style={{ color: l.kind === "add" ? "#93C5FD" : l.kind === "ok" ? BOLT_COLOR : "#D0DAE6", fontWeight: l.kind === "ok" ? 700 : 400, wordBreak: "break-word" }}>{l.text}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div style={{ flex: 1, minWidth: 0, display: "flex" }}>
              {!appOn ? (
                <div style={{ flex: 1, borderRadius: 12, border: "1.5px dashed rgba(184,200,218,0.28)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, color: "#9FB0C7", textAlign: "center", padding: 20 }}>
                  <BoltGlyphIcon kind="app" size={36} color={phase ? BOLT_COLOR : "#7F93AE"} />
                  <span style={{ fontSize: 17, lineHeight: "24px" }}>{phase ? "Building the app..." : "The app appears here when the build finishes"}</span>
                </div>
              ) : (
                <div data-eot-app={wide ? "wide" : "built"} className="bolt-anim" style={{ position: "relative", flex: 1, minWidth: 0, borderRadius: 12, overflow: "hidden", background: "#F8FAFC", color: "#0F172A", boxShadow: wide ? `0 0 0 2px ${BOLT_COLOR}, 0 0 36px rgba(45,212,191,0.18)` : reduced ? "0 0 0 1px #B8C8DA66" : `0 0 0 2px ${BOLT_COLOR}`, animation: `eotIn 240ms ${EOT_EASE} both`, transition: "box-shadow 180ms ease-out" }}>
                  <div style={{ height: 48, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "0 16px", background: MCK_BLUE, color: "#FFFFFF" }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 18, lineHeight: "22px", fontWeight: 700, whiteSpace: "nowrap" }}><BoltGlyphIcon kind="chart" size={18} color="#FFFFFF" />{app.title}</span>
                    <span style={{ fontFamily: MONO, fontSize: 16, lineHeight: "20px", fontWeight: 600, letterSpacing: 0.5, textTransform: "uppercase", color: "#0F2A52", background: "#E6F0F5", borderRadius: 4, padding: "2px 8px", whiteSpace: "nowrap" }}>{app.tag}</span>
                  </div>
                  <div style={{ padding: "12px 16px 0" }}>
                    <div style={{ fontSize: 16, lineHeight: "20px", color: "#475569", marginBottom: 6 }}>{app.subLabel}</div>
                    <table data-fin-table style={{ width: "100%", borderCollapse: "collapse", background: "#FFFFFF", border: "1px solid #E2E8F0" }}>
                      <thead><tr>{app.columns.map((col, i) => <th key={col} scope="col" style={{ ...th, textAlign: i === 0 ? "left" : "right" }}>{col}</th>)}</tr></thead>
                      <tbody className="bolt-anim" style={{ opacity: rowsOn ? 1 : 0, transition: "opacity 200ms ease-out" }}>
                        {app.rows.map((r) => (
                          <tr key={r.drug} data-fin-row data-units={r.units}>
                            <th scope="row" style={{ ...td, textAlign: "left", fontWeight: 600, color: "#0F172A" }}>{r.drug}</th>
                            <td style={td}>{usdK(r.price)}</td>
                            <td style={td}>{usdK(r.reimbursement)}</td>
                            <td style={{ ...td, fontWeight: 700, color: MCK_BLUE }}>{usdK(r.rebate)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div style={{ display: "flex", gap: 14, alignItems: "flex-start", marginTop: 12, height: 200 }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 16, lineHeight: "20px", fontWeight: 700, color: "#334155", marginBottom: 4 }}>{app.chartCaption}</div>
                        <div role="img" aria-label={app.chartCaption + ": " + app.rows.map((r) => r.drug + " " + r.units.toLocaleString("en-US")).join(", ")} style={{ display: "flex", alignItems: "flex-end", gap: 14, height: 176 }}>
                          {app.rows.map((r) => (
                            <div key={r.drug} style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", height: "100%" }}>
                              <span style={{ fontSize: 16, lineHeight: "20px", fontWeight: 600, color: "#334155", fontVariantNumeric: "tabular-nums" }}>{r.units.toLocaleString("en-US")}</span>
                              <span data-fin-bar className="bolt-anim" style={{ display: "block", flexShrink: 0, width: "100%", height: Math.round((r.units / maxUnits) * 136), borderRadius: "3px 3px 0 0", background: r.units === maxUnits ? MCK_BLUE : "#427FA1", transformOrigin: "center bottom", transform: barsOn ? "none" : "scaleY(0)", transition: `transform 320ms ${EOT_EASE}` }} />
                              <span style={{ fontSize: 16, lineHeight: "20px", color: "#475569", whiteSpace: "nowrap" }}>{r.drug}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <ul aria-label="Built in" style={{ listStyle: "none", margin: 0, padding: 0, flex: `0 0 ${wide ? 204 : 186}px`, display: "grid", gap: 10, justifyItems: "start", alignContent: "start", transition: `flex-basis 550ms ${EOT_EASE}` }} className="bolt-anim">
                        {app.layers.map((ly, i) => {
                          const on = e >= T.chipAt(i);
                          return (
                            <li key={ly.label} data-fin-layer={on ? "on" : "off"} className="bolt-anim" style={{ display: "flex", alignItems: "center", gap: 6, fontSize: wide ? 18 : 16, lineHeight: wide ? "22px" : "20px", fontWeight: 700, color: "#0F2A52", background: "#E6F0F5", border: "1px solid rgba(0,90,140,0.35)", borderRadius: 999, padding: "3px 11px 3px 8px", whiteSpace: "nowrap", opacity: on ? 1 : 0, transform: on ? "none" : "translateY(6px)", transition: `opacity 180ms ease-out, transform 180ms ${EOT_EASE}` }}>
                              <BoltGlyphIcon kind={ly.icon} size={16} color={MCK_BLUE} />{ly.label}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </div>
                  <span className="bolt-anim" data-eot-stamp={stampOn ? "on" : "off"} style={{ position: "absolute", right: 14, bottom: 9, display: "inline-flex", alignItems: "center", gap: 8, padding: "8px 14px", borderRadius: 8, background: "#0B1A33", border: "2px solid #4ADE80", color: "#4ADE80", fontSize: 17, lineHeight: "21px", fontWeight: 700, letterSpacing: 0.8, textTransform: "uppercase", opacity: stampOn ? 1 : 0, transform: stampOn ? "none" : "scale(1.04)", transition: `opacity 200ms ease-out, transform 200ms ${EOT_EASE}` }}>
                    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="#4ADE80" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    {"Engineer review"}
                  </span>
                </div>
              )}
            </div>
          </div>
          <p aria-live="polite" data-eot-caption style={{ margin: 0, height: 26, flexShrink: 0, fontSize: 17, lineHeight: "26px", color: stampOn ? BOLT_COLOR : "#D0DAE6", fontWeight: stampOn ? 700 : 400 }}>
            {stampOn ? c.doneCaption : phase ? "Claude Code is building from a plain-English request" : "One request in plain English. Claude Code does the build."}
          </p>
        </div>
      </div>
      <div className="bolt-anim" data-eot-payoff={barOn ? "on" : "off"} style={{ marginTop: 16, opacity: barOn ? 1 : 0, transition: "opacity 220ms ease-out" }}><EotBar text="Bolt is the data and infrastructure under every app, not a quick app builder." /></div>
    </div>
  );
}

// Scene 2 data: one 30-week axis, traditional path above, Bolt path below
const EOT_WEEKS = 30;
const EOT_PROTO = 3;
const EOT_DEV = 28;
const EOT_HATCH = "Engineering takes it to production";
// Second label at the right end of the hatched lane, shown once the playhead reaches this week
const EOT_TAIL = "then roadmap and enhancements";
const EOT_TAIL_WEEK = 24;
const eotTlTrad: TlPhase[] = [
  { name: "Business case and capital request", from: 0, to: 6 },
  { name: "Approval", from: 6, to: 19 },
  { name: "Scrum team stood up", from: 19, to: EOT_DEV },
];
const eotTlBolt: TlPhase[] = [
  { name: "Define the problem", from: 0, to: 1 },
  { name: "Build the prototype", from: 1, to: EOT_PROTO },
  { name: EOT_HATCH, from: EOT_PROTO, to: EOT_WEEKS },
];
// cubic-bezier(x1, y1, x2, y2) as a function of progress, for the JS-driven sweep
const eotBezier = (x1: number, y1: number, x2: number, y2: number) => (x: number) => {
  const at = (a: number, b: number, t: number) => 3 * (1 - t) * (1 - t) * t * a + 3 * (1 - t) * t * t * b + t * t * t;
  let lo = 0, hi = 1, t = x;
  for (let i = 0; i < 30; i++) { const v = at(x1, x2, t); if (Math.abs(v - x) < 1e-5) break; if (v < x) lo = t; else hi = t; t = (lo + hi) / 2; }
  return at(y1, y2, t);
};
const eotEaseOut = eotBezier(0, 0, 0.58, 1);
const eotEaseInOut = eotBezier(0.4, 0, 0.2, 1);
// Sweep: start at 400ms, 0 to 3 over 900ms, hold 850ms at the prototype, then 3 to 30 over 3000ms
const EOT_SWEEP = { start: 400, toProto: 900, hold: 850, toEnd: 3000 };
const eotSweepWeek = (t: number) => {
  const a = EOT_SWEEP.start, b = a + EOT_SWEEP.toProto, c = b + EOT_SWEEP.hold, d = c + EOT_SWEEP.toEnd;
  if (t <= a) return 0;
  if (t < b) return EOT_PROTO * eotEaseOut((t - a) / EOT_SWEEP.toProto);
  if (t < c) return EOT_PROTO;
  if (t < d) return EOT_PROTO + (EOT_WEEKS - EOT_PROTO) * eotEaseInOut((t - c) / EOT_SWEEP.toEnd);
  return EOT_WEEKS;
};
const EOT_SWEEP_END = EOT_SWEEP.start + EOT_SWEEP.toProto + EOT_SWEEP.hold + EOT_SWEEP.toEnd;

// Scene 2: the two-lane timeline, then the outcome tiles and closing bar once the sweep ends or a drag starts
function EotChanges() {
  const reduced = useEotReduced();
  const [week, setWeek] = useState(reduced ? EOT_WEEKS : 0);
  const [manual, setManual] = useState(false);
  const [run, setRun] = useState(0);
  const [held, setHeld] = useState(false);
  // 0: timeline only. 1: tiles. 2: tiles and closing bar. Stays up on replay.
  const [reveal, setReveal] = useState(reduced ? 2 : 0);
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    if (manual) return;
    if (reduced) { setWeek(EOT_WEEKS); setReveal(2); return; }
    let raf = 0, timer = 0;
    const start = performance.now();
    setHeld(false);
    const tick = (now: number) => {
      const t = now - start;
      setWeek(eotSweepWeek(t));
      if (t >= EOT_SWEEP.start + EOT_SWEEP.toProto) setHeld(true);
      if (t < EOT_SWEEP_END) raf = requestAnimationFrame(tick);
      else { setReveal((r) => Math.max(r, 1)); timer = window.setTimeout(() => setReveal(2), 280); }
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.clearTimeout(timer); };
  }, [run, manual, reduced]);
  const replay = () => { setManual(false); setWeek(0); setRun((r) => r + 1); };
  const drag = (v: number) => { setManual(true); setWeek(v); setReveal(2); };

  // Manual input shows the actual whole or half week; the sweep shows completed whole weeks. Visual and spoken readouts share it.
  const shownWeek = manual ? Math.round(week * 2) / 2 : Math.floor(week + 1e-6);
  const proto = week >= EOT_PROTO - 1e-6;
  const dev = week >= EOT_DEV - 1e-6;
  const tradText = week <= 0 ? "Not started" : dev ? "" : tlPhaseName(eotTlTrad, week);
  const boltText = week <= 0 ? "Not started" : proto ? "" : tlPhaseName(eotTlBolt, week);
  const boltResult = "Working prototype · week " + EOT_PROTO;
  const pct = (w: number) => `${(w / EOT_WEEKS) * 100}%`;
  // Vertical layout of the track, in px from its top
  const Y = { trad: 32, lane: 56, under: 40, lead: 44 };
  const tradBot = Y.trad + Y.lane, boltTop = tradBot + Y.under + Y.lead, boltBot = boltTop + Y.lane, trackH = boltBot + Y.under;

  const lane = (phases: TlPhase[], color: string, top: number) => (
    <div style={{ position: "absolute", left: 0, right: 0, top, height: Y.lane, zIndex: 1 }}>
      {phases.map((p, i) => {
        const fill = Math.max(0, Math.min(1, (week - p.from) / (p.to - p.from)));
        const widthPct = ((p.to - p.from) / EOT_WEEKS) * 100;
        const hatch = p.name === EOT_HATCH;
        const label: React.CSSProperties = { position: "absolute", inset: 0, display: "flex", alignItems: "center", boxSizing: "border-box", padding: "0 14px", fontSize: 18, lineHeight: "21px", fontWeight: 600 };
        return (
          <div key={p.name} data-eot-seg={p.name} style={{ position: "absolute", top: 0, bottom: 0, left: `calc(${pct(p.from)} + 1px)`, width: `calc(${widthPct}% - 2px)`, borderRadius: 5, background: "#14284B", border: "1px solid rgba(184,200,218,0.14)", overflow: "hidden", boxSizing: "border-box" }}>
            <div data-eot-fill style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${fill * 100}%`, background: hatch ? "repeating-linear-gradient(135deg, #2DD4BF33 0 8px, #2DD4BF14 8px 16px)" : color, opacity: hatch ? 1 : i % 2 ? 0.72 : 0.95, filter: hatch && reveal >= 1 ? "saturate(0.55)" : undefined, transition: hatch && !reduced ? "filter 400ms ease-out" : undefined }} />
            {widthPct > 9 && <span data-eot-lane-label="base" style={{ ...label, color: hatch ? "#E2EAF2" : "#B8C8DA" }}>{p.name}</span>}
            {hatch && <span data-eot-lane-label="tail" data-eot-tail={week >= EOT_TAIL_WEEK - 1e-6 ? "on" : "off"} className="bolt-anim" style={{ ...label, justifyContent: "flex-end", padding: "0 15px 0 14px", color: "#E2EAF2", whiteSpace: "nowrap", opacity: week >= EOT_TAIL_WEEK - 1e-6 ? 1 : 0, transition: "opacity 200ms ease-out" }}>{EOT_TAIL}</span>}
            {widthPct > 9 && !hatch && <span aria-hidden="true" data-eot-lane-label="over" style={{ ...label, color: "#0B1A33", clipPath: `inset(0 ${(1 - fill) * 100}% 0 0)` }}>{p.name}</span>}
          </div>
        );
      })}
    </div>
  );
  // Signature moment: a bracket from the prototype to the start of traditional development, once the sweep ends or a drag starts
  const bracket = reveal >= 1;
  const guide: React.CSSProperties = { position: "absolute", width: 1, marginLeft: -0.5, background: "#2DD4BF80", transformOrigin: "center bottom", transform: bracket ? "none" : "scaleY(0)", transition: reduced ? "none" : "transform 260ms ease-out", zIndex: 0 };
  const narrow = eotTlBolt.filter((p) => ((p.to - p.from) / EOT_WEEKS) * 100 <= 9);

  return (
    <div data-eot-reveal={reveal} style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
      <div style={{ marginTop: 24, flexShrink: 0 }}>
        <div style={{ height: 52, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
            <span aria-hidden="true" data-eot-week style={{ fontFamily: MONO, fontSize: 40, lineHeight: "48px", fontWeight: 700, color: "#FFFFFF", fontVariantNumeric: "tabular-nums", minWidth: 236 }}>{"Week " + shownWeek}</span>
            <span data-eot-illustrative style={{ fontFamily: MONO, fontSize: 16, lineHeight: "20px", fontWeight: 500, color: "#B8C8DA", border: "1px solid #B8C8DA66", borderRadius: 5, padding: "2px 8px", whiteSpace: "nowrap" }}>Illustrative</span>
            <span data-demo-control style={{ fontSize: 18, lineHeight: "24px", color: "#B8C8DA" }}>Drag the timeline to compare</span>
          </div>
          <BoltButton data-demo-control onClick={replay} style={{ background: "transparent", padding: "8px 14px" }}>
            <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24"><path d="M7 4v16l13-8L7 4Z" fill="currentColor" /></svg>
            <span>Play</span>
          </BoltButton>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "132px minmax(0, 1fr)", columnGap: 16, marginTop: 16 }}>
          <div aria-hidden="true" style={{ position: "relative", height: trackH }}>
            {([["Traditional", "#FFFFFF", Y.trad], ["With Bolt", BOLT_COLOR, boltTop]] as const).map(([text, color, top]) => (
              <div key={text} style={{ position: "absolute", left: 0, top, height: Y.lane, lineHeight: `${Y.lane}px`, fontSize: 20, fontWeight: 600, color, whiteSpace: "nowrap" }}>{text}</div>
            ))}
          </div>
          <div style={{ minWidth: 0 }}>
            <div data-eot-track style={{ position: "relative", height: trackH, borderRadius: 6, outline: focused ? "3px solid #FFFFFF" : "none", outlineOffset: 8 }}>
              <div aria-hidden="true">
                <span data-eot-guide className="bolt-anim" style={{ ...guide, left: pct(EOT_PROTO), top: 18, height: boltTop - 4 - 18 }} />
                <span data-eot-guide className="bolt-anim" style={{ ...guide, left: pct(EOT_DEV), top: 18, height: Y.trad - 5 - 18 }} />
                <span data-eot-bracket={bracket ? "on" : "off"} className="bolt-anim" style={{ position: "absolute", left: pct(EOT_PROTO), width: pct(EOT_DEV - EOT_PROTO), top: 8, height: 10, boxSizing: "border-box", borderTop: "2px solid #2DD4BFB3", borderLeft: "2px solid #2DD4BFB3", borderRight: "2px solid #2DD4BFB3", marginTop: 0, clipPath: bracket ? "inset(0 0 0 0)" : "inset(0 100% 0 0)", transition: reduced ? "none" : "clip-path 650ms cubic-bezier(.4,0,.2,1) 200ms", zIndex: 2 }} />
                {[6, 12, 18, 24].map((w) => <span key={w} data-eot-week-guide style={{ position: "absolute", left: pct(w), top: Y.trad - 8, height: trackH - Y.trad + 8, width: 1, marginLeft: -0.5, background: "#B8C8DA", opacity: 0.14, zIndex: 0 }} />)}
                {lane(eotTlTrad, "#B8C8DA", Y.trad)}
                {lane(eotTlBolt, BOLT_COLOR, boltTop)}
                <p data-eot-trad-status style={{ position: "absolute", left: 0, top: tradBot + 8, margin: 0, fontSize: 18, lineHeight: "24px", fontWeight: 500, color: "#D0DAE6", whiteSpace: "nowrap", zIndex: 1 }}>{tradText}</p>
                <span data-eot-marker style={{ position: "absolute", top: Y.trad - 5, height: Y.lane + 5 + 36, left: pct(EOT_DEV), width: 2, marginLeft: -1, borderRadius: 1, background: "#FFFFFF", zIndex: 2 }} />
                <span data-eot-marker-label style={{ position: "absolute", top: tradBot + 8, right: `calc(100% - ${pct(EOT_DEV)})`, paddingRight: 10, fontSize: 22, lineHeight: "28px", fontWeight: 700, color: "#FFFFFF", whiteSpace: "nowrap" }}>Development starts</span>
                {narrow.map((p, k) => {
                  const mid = boltTop - Y.lead + 11 + k * 22;
                  return (
                    <React.Fragment key={p.name}>
                      <span style={{ position: "absolute", left: pct((p.from + p.to) / 2), top: mid, width: `calc(${pct(EOT_PROTO - (p.from + p.to) / 2)} - 9px)`, height: boltTop - mid, boxSizing: "border-box", borderLeft: "1px solid rgba(208,218,230,0.75)", borderTop: "1px solid rgba(208,218,230,0.75)" }} />
                      <span data-eot-leader style={{ position: "absolute", left: `calc(${pct(EOT_PROTO)} + 9px)`, top: mid - 11, fontSize: 16, lineHeight: "22px", fontWeight: 600, color: "#D0DAE6", whiteSpace: "nowrap" }}>{p.name}</span>
                    </React.Fragment>
                  );
                })}
                <p data-eot-bolt-status style={{ position: "absolute", left: 0, top: boltBot + 6, margin: 0, fontSize: 16, lineHeight: "24px", fontWeight: 500, color: "#D0DAE6", whiteSpace: "nowrap" }}>{boltText}</p>
                <span data-eot-tick style={{ position: "absolute", top: boltTop - 4, height: Y.lane + 4 + 28, left: pct(EOT_PROTO), width: 2, marginLeft: -1, borderRadius: 1, background: BOLT_COLOR, zIndex: 2 }} />
                {held && !reduced && <span key={run} className="bolt-anim" data-eot-halo style={{ position: "absolute", top: boltTop - 4, height: Y.lane + 4 + 28, left: pct(EOT_PROTO), width: 2, marginLeft: -1, borderRadius: 1, boxShadow: `0 0 16px 5px ${BOLT_COLOR}`, animation: "eotHalo 380ms ease-out both", zIndex: 2 }} />}
                {proto && <p data-eot-result style={{ position: "absolute", left: `calc(${pct(EOT_PROTO)} + 9px)`, top: boltBot + 4, margin: 0, fontSize: 22, lineHeight: "28px", fontWeight: 700, color: BOLT_COLOR, whiteSpace: "nowrap" }}>{boltResult}</p>}
              </div>
              <div aria-hidden="true" data-eot-playhead style={{ position: "absolute", top: Y.trad - 8, height: boltBot - Y.trad + 16, left: pct(week), width: 2, marginLeft: -1, background: "#FFFFFF", boxShadow: "0 0 10px rgba(255,255,255,0.55)", pointerEvents: "none", zIndex: 3 }}>
                <span style={{ position: "absolute", top: -10, left: -9, width: 20, height: 20, boxSizing: "border-box", borderRadius: "50%", background: BOLT_COLOR, border: "3px solid #FFFFFF", boxShadow: `0 0 16px ${BOLT_COLOR}` }} />
              </div>
              <input
                type="range" className="bolt-range" min={0} max={EOT_WEEKS} step={0.5}
                value={Math.round(week * 2) / 2}
                onChange={(ev) => drag(Number(ev.target.value))}
                onFocus={(ev) => setFocused(ev.currentTarget.matches(":focus-visible"))} onBlur={() => setFocused(false)}
                onPointerUp={(ev) => { ev.currentTarget.blur(); (ev.currentTarget.closest('[role="dialog"]') as HTMLElement | null)?.focus(); }}
                aria-label="Weeks since kickoff"
                aria-valuetext={`Week ${shownWeek}. Traditional: ${dev ? "Six to seven months in, development starts" : tradText}. With Bolt: ${proto ? boltResult : boltText}.`}
                style={{ position: "absolute", left: 0, right: 0, top: Y.trad - 14, width: "100%", height: boltBot - Y.trad + 14, margin: 0, opacity: 0, cursor: "ew-resize", zIndex: 4 }}
              />
            </div>
            <div aria-hidden="true" data-eot-axis style={{ position: "relative", height: 44, marginTop: 2 }}>
              {[0, 6, 12, 18, 24, 30].map((w) => (
                <React.Fragment key={w}>
                  <span data-eot-axis-tick style={{ position: "absolute", left: pct(w), top: 0, width: 2, height: 10, marginLeft: w === 0 ? 0 : w === EOT_WEEKS ? -2 : -1, background: "#B8C8DA" }} />
                  <span data-eot-axis-label style={{ position: "absolute", left: pct(w), top: 14, transform: w === 0 ? "none" : w === EOT_WEEKS ? "translateX(-100%)" : "translateX(-50%)", fontSize: 24, lineHeight: "30px", fontWeight: 600, color: "#E2EAF2", fontFamily: MONO, whiteSpace: "nowrap" }}>{w === EOT_WEEKS ? w + " wk" : "" + w}</span>
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="bolt-anim" style={{ flex: 1, minHeight: 0, margin: "16px 0 40px", display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 18, opacity: reveal >= 1 ? 1 : 0, transition: "opacity 240ms ease-out" }}>
        {eotOutcomes.map((o) => (
          <div key={o.head} data-eot-outcome style={{ ...EOT_SURFACE, borderTop: `3px solid ${BOLT_COLOR}`, padding: "20px 24px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <p style={{ margin: 0, fontSize: 28, fontWeight: 700, color: "#FFFFFF", lineHeight: "34px" }}>{o.head}</p>
            <p style={{ margin: "8px 0 0", fontSize: 20, lineHeight: "28px", color: "#D0DAE6", textWrap: "balance" }}>{o.sub}</p>
          </div>
        ))}
      </div>
      <div className="bolt-anim" style={{ flexShrink: 0, opacity: reveal >= 2 ? 1 : 0, transition: "opacity 200ms ease-out" }}><EotBar text="Engineering stays essential. Its time moves from rebuilding the same foundations to architecture, security, integration and scale." /></div>
    </div>
  );
}

// Scene 4 schedule in ms. With the illumination on (signature moment) the closing bar waits for it to settle.
const EOT_VALUE_GLOW = true;
const EOT_VALUE_T = { bars: 320, barMs: 480, barStagger: 120, total: 960, totalMs: 600, peak: 1560, rest: 2000, bar: EOT_VALUE_GLOW ? 2200 : 1600, barFade: EOT_VALUE_GLOW ? 300 : 220 };
const EOT_VALUE_END = EOT_VALUE_T.bar + EOT_VALUE_T.barFade;

function EotValue() {
  const reduced = useEotReduced();
  const [e, setE] = useState(reduced ? EOT_VALUE_END : 0);
  useEffect(() => {
    if (reduced) { setE(EOT_VALUE_END); return; }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(EOT_VALUE_END, now - start);
      setE(t);
      if (t < EOT_VALUE_END) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);
  const T = EOT_VALUE_T;
  const total = eotValueYears.reduce((t, y) => t + y.m, 0);
  const maxM = Math.max(...eotValueYears.map((y) => y.m));
  const BAR_H = 300, BAR_W = 76, BAR_GAP = 18;
  const grown = e >= T.bars;
  const k = Math.max(0, Math.min(1, (e - T.total) / T.totalMs));
  const count = Math.round(total * (1 - Math.pow(1 - k, 3)));
  // Illumination: rises with the count, peaks as it lands, settles to a resting level
  const glow = !EOT_VALUE_GLOW ? 0 : e <= T.total ? 0 : e < T.peak ? (e - T.total) / (T.peak - T.total) : e < T.rest ? 1 - 0.3 * ((e - T.peak) / (T.rest - T.peak)) : 0.7;
  const tr = (ms: number, delay = 0) => (reduced ? "none" : `opacity ${ms}ms ease-out ${delay}ms, transform ${ms}ms ${EOT_EASE} ${delay}ms`);
  // Three panels share the row. Each heading sits at the top of its panel, so the three share one line; the content is centred in the space under it.
  const panel: React.CSSProperties = { ...EOT_SURFACE, padding: "20px 24px", minWidth: 0, minHeight: 0, position: "relative", overflow: "hidden", display: "flex", flexDirection: "column" };
  const mid: React.CSSProperties = { flex: 1, minHeight: 0, display: "flex", flexDirection: "column", justifyContent: "center" };
  const head = (children: React.ReactNode) => <p data-eot-panel-head style={{ margin: 0, flexShrink: 0, fontSize: 28, fontWeight: 700, lineHeight: "34px", color: "#FFFFFF" }}>{children}</p>;
  const chipRows = [eotTeams.slice(0, 3), eotTeams.slice(3, 5), eotTeams.slice(5)];
  return (
    <div data-eot-value={e >= EOT_VALUE_END ? "done" : "running"} style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", gap: 18 }}>
      <div data-eot-lower style={{ flex: "1 1 0", minHeight: 0, display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gridTemplateRows: "minmax(0, 1fr)", gap: 18 }}>
        <div data-eot-chart style={panel}>
          {head("Planned value by year ($M)")}
          <div style={{ ...mid, alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 24 }}>
              <div role="img" aria-label={eotValueYears.map((y) => y.fy + " $" + y.m + " million").join(", ")}>
                <div data-eot-baseline style={{ display: "flex", alignItems: "flex-end", gap: BAR_GAP, padding: "0 10px", borderBottom: "2px solid #7F93AE" }}>
                  {eotValueYears.map((y, i) => (
                    <div key={y.fy} data-eot-bar style={{ display: "flex", flexDirection: "column", alignItems: "center", width: BAR_W }}>
                      <span data-eot-bar-value className="bolt-anim" style={{ fontSize: 36, fontWeight: 700, lineHeight: "42px", color: "#FFFFFF", fontVariantNumeric: "tabular-nums", marginBottom: 8, opacity: grown ? 1 : 0, transition: tr(T.barMs, i * T.barStagger) }}>{"$" + y.m}</span>
                      <span data-eot-bar-fill className="bolt-anim" style={{ display: "block", flexShrink: 0, width: "100%", height: Math.round((y.m / maxM) * BAR_H), boxSizing: "border-box", borderRadius: "6px 6px 0 0", background: y.planned ? "rgba(45,212,191,0.28)" : BOLT_COLOR, border: y.planned ? `2px dashed ${BOLT_COLOR}` : "none", borderBottom: "none", transformOrigin: "center bottom", transform: grown ? "none" : "scaleY(0)", transition: tr(T.barMs, i * T.barStagger) }} />
                    </div>
                  ))}
                </div>
                <div aria-hidden="true" style={{ display: "flex", gap: BAR_GAP, padding: "6px 10px 0" }}>
                  {eotValueYears.map((y) => <span key={y.fy} style={{ width: BAR_W, textAlign: "center", fontSize: 22, lineHeight: "28px", fontWeight: 600, color: "#D0DAE6" }}>{y.fy}</span>)}
                </div>
              </div>
              <div style={{ position: "relative", paddingBottom: 36 }}>
                {EOT_VALUE_GLOW && <span aria-hidden="true" data-eot-glow style={{ position: "absolute", left: "50%", top: "50%", width: 320, height: 238, margin: "-137px 0 0 -160px", background: "radial-gradient(ellipse at center, rgba(245,158,11,0.14) 0%, rgba(245,158,11,0.05) 45%, transparent 75%)", opacity: glow, pointerEvents: "none" }} />}
                <span style={srOnly}>{"$" + total + "M AIM28 total"}</span>
                {/* the slot is sized by the final value, so the bars never move while the total counts */}
                <p aria-hidden="true" className="bolt-anim" style={{ position: "relative", margin: 0, fontSize: 112, fontWeight: 700, letterSpacing: -2.8, lineHeight: "118px", color: EOT_ORANGE, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap", opacity: e >= T.total ? 1 : 0, transition: reduced ? "none" : "opacity 160ms ease-out" }}>
                  <span style={{ visibility: "hidden" }}>{"$" + total + "M"}</span>
                  <span data-eot-total style={{ position: "absolute", left: 0, top: 0 }}>{"$" + count + "M"}</span>
                </p>
                <p aria-hidden="true" data-eot-total-label className="bolt-anim" style={{ position: "relative", margin: "6px 0 0", fontSize: 26, lineHeight: "32px", fontWeight: 600, color: "#FFFFFF", whiteSpace: "nowrap", opacity: e >= T.total ? 1 : 0, transition: reduced ? "none" : "opacity 160ms ease-out" }}>AIM28 total</p>
              </div>
            </div>
          </div>
          <p style={{ margin: 0, flexShrink: 0, fontSize: 16, lineHeight: "22px", color: "#B8C8DA" }}>{EOT_VALUE_SOURCE}</p>
        </div>
        <div data-eot-group style={panel}>
          {head(<>{"7 teams already building, targeting "}<span style={{ whiteSpace: "nowrap" }}>20 live apps</span>{" by end of FY27"}</>)}
          <div style={mid}>
            <div data-eot-chips className="bolt-anim" style={{ display: "grid", gap: 14, opacity: grown ? 1 : 0, transform: grown ? "none" : "translateY(6px)", transition: tr(220) }}>
              {chipRows.map((r, i) => (
                <div key={i} data-eot-chiprow style={{ display: "flex", gap: 12 }}>
                  {r.map((t) => <span key={t} data-eot-chip style={{ fontSize: 24, lineHeight: "30px", fontWeight: 600, color: "#FFFFFF", background: "#2DD4BF14", border: "1px solid #2DD4BF40", borderRadius: 8, padding: "10px 16px", whiteSpace: "nowrap" }}>{t}</span>)}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div data-eot-group style={panel}>
          {head("What it takes to scale")}
          <div style={mid}><ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 24 }}>
            {eotScaleNeeds.map((t) => (
              <li key={t} data-eot-need style={{ display: "flex", gap: 14, alignItems: "flex-start", fontSize: 24, lineHeight: "34px", color: "#D0DAE6" }}>
                <span aria-hidden="true" style={{ flexShrink: 0, width: 8, height: 8, marginTop: 13, borderRadius: "50%", background: BOLT_COLOR }} />
                <span>{t}</span>
              </li>
            ))}
          </ul></div>
        </div>
      </div>
      <div className="bolt-anim" data-eot-closing={e >= T.bar ? "on" : "off"} style={{ flexShrink: 0, opacity: e >= T.bar ? 1 : 0, transition: reduced ? "none" : `opacity ${T.barFade}ms ease-out` }}><EotBar text="Today this is nine applications in Provider Solutions. The same model can extend across O&M and the enterprise." /></div>
    </div>
  );
}

const eotSceneIds = ["e-title", "e-what", "e-changes", "e-solving", "e-value"] as const;
type EotSceneId = (typeof eotSceneIds)[number];

function EotScene({ id, open, onToggle, still = false }: { id: EotSceneId; open: EotOpen; onToggle: (id: "nova" | "practice") => void; still?: boolean }) {
  const col: React.CSSProperties = { flex: 1, minHeight: 0, display: "flex", flexDirection: "column" };
  if (id === "e-title") return (
    // Same promise as the Bolt Build title scene, without the cloud vendor in the sub line. The composition spans the full 1664px content width, and the 760px stack is the largest thing after the headline.
    <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div data-eot-opener style={{ width: "100%", display: "flex", gap: 64, alignItems: "center" }}>
        <div className="bolt-anim" style={{ flex: "1 1 0", minWidth: 0, ...eotEnter(0) }}>
          <p style={{ fontFamily: MONO, fontSize: 20, lineHeight: "26px", fontWeight: 600, letterSpacing: 1.4, textTransform: "uppercase", color: BOLT_COLOR, margin: "0 0 18px" }}>{"Bolt PaaS \u00B7 Application layer"}</p>
          <h2 style={{ fontSize: 104, lineHeight: "108px", fontWeight: 700, letterSpacing: -2, whiteSpace: "nowrap", color: "#FFFFFF", margin: 0 }}>Build in weeks,<br />not months.</h2>
          <p style={{ fontSize: 30, lineHeight: "42px", color: "#D0DAE6", margin: "30px 0 0", maxWidth: 760, textWrap: "balance" }}>{"Security, data, access and deployment are built once, so the business can take an idea to working software in weeks."}</p>
        </div>
        <div style={{ flex: "0 0 760px" }}><EotStack width={760} assemble /></div>
      </div>
    </div>
  );
  if (id === "e-what") return (
    <div style={col}>
      <EotHeading eyebrow={"01 · What is Bolt?"} title="Bolt turns business ideas into governed software in weeks." />
      <div className="bolt-anim" style={{ ...eotEnter(80), ...col }}><EotWhat /></div>
    </div>
  );
  if (id === "e-changes") return (
    <div style={col}>
      <EotHeading eyebrow={"02 \u00B7 What it changes"} title="From months in a queue to a prototype in 2–4 weeks" />
      <div className="bolt-anim" style={{ ...eotEnter(80), ...col }}><EotChanges /></div>
    </div>
  );
  if (id === "e-solving") return (
    <div style={col}>
      <EotHeading eyebrow={"03 \u00B7 Proof"} title="What problems is Bolt solving today?" />
      <EotSolving open={open} onToggle={onToggle} still={still} />
    </div>
  );
  return (
    <div style={col}>
      <EotHeading eyebrow={"04 · Value"} title="O&M now has a repeatable, lower-cost way to innovate" />
      <div className="bolt-anim" style={{ ...eotEnter(80), ...col }}><EotValue /></div>
    </div>
  );
}

function EotPresenter({ onExit, start = 0 }: { onExit: () => void; start?: number }) {
  const reduced = useEotReduced();
  const [scene, setScene] = useState(start);
  const boxRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [mouse, setMouse] = useState({ x: -999, y: -999 });
  const [origin, setOrigin] = useState("50% 50%");
  const [idle, setIdle] = useState(false);
  const [toast, setToast] = useState<{ n: number; text: string } | null>(null);
  // Pointer position, known only once the pointer has been over the stage. Until then Z and L act at the stage centre.
  const mouseRef = useRef<{ x: number; y: number } | null>(null);
  const [eotOpen, setEotOpen] = useState<EotOpen>(null);
  const liveRef = useRef({ spot: false, zoom: false, eotOpen: false });
  liveRef.current = { spot, zoom, eotOpen: eotOpen !== null };
  const lastDismiss = useRef(0);
  const last = eotSceneIds.length - 1;
  const point = () => {
    if (mouseRef.current) return mouseRef.current;
    const r = stageRef.current?.getBoundingClientRect();
    return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: 0, y: 0 };
  };
  const originFor = (x: number, y: number) => {
    const outer = stageRef.current, inner = zoomRef.current;
    if (!outer || !inner) return "50% 50%";
    const r = outer.getBoundingClientRect();
    return `${x - r.left + outer.scrollLeft - inner.offsetLeft}px ${y - r.top + outer.scrollTop - inner.offsetTop}px`;
  };
  const onStageMove = (ev: React.MouseEvent) => {
    mouseRef.current = { x: ev.clientX, y: ev.clientY };
    if (liveRef.current.zoom) setOrigin(originFor(ev.clientX, ev.clientY));
  };
  const onMove = (ev: React.MouseEvent) => {
    if (liveRef.current.spot && mouseRef.current) setMouse({ x: ev.clientX, y: ev.clientY });
  };
  // One dismiss path for Escape, the Esc button and a lost fullscreen: zoom first, then an open card, then the deck
  const exitRef = useRef(onExit);
  exitRef.current = onExit;
  const dismiss = React.useCallback((allowExit = true) => {
    const now = performance.now();
    if (now - lastDismiss.current < 250) return;
    lastDismiss.current = now;
    if (liveRef.current.zoom) setZoom(false);
    else if (liveRef.current.eotOpen) setEotOpen(null);
    else if (allowExit) exitRef.current();
  }, []);
  useEffect(() => {
    boxRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const el = document.documentElement;
    if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
    // The browser takes Escape to leave fullscreen before the page sees it, so treat that as one dismiss: it exits the deck only when nothing is open
    const onFs = () => { if (!document.fullscreenElement) dismiss(); };
    document.addEventListener("fullscreenchange", onFs);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("fullscreenchange", onFs);
      if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
    };
  }, [dismiss]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const k = e.key;
      const t = e.target instanceof Element ? e.target : null;
      // A focused control keeps the keys it uses; the deck gets the rest
      if (t?.closest('input[type="range"]') && (k.startsWith("Arrow") || k === "Home" || k === "End" || k === "PageUp" || k === "PageDown")) return;
      if (t?.closest('[role="tab"]') && (k === "ArrowLeft" || k === "ArrowRight" || k === "Home" || k === "End")) return;
      if (t?.closest('button, a[href], [role="tab"]') && (k === " " || k === "Enter")) return;
      if (t?.closest("[data-eot-scroll]") && (k === "ArrowUp" || k === "ArrowDown" || k === "PageUp" || k === "PageDown" || k === "Home" || k === "End" || k === " ")) return;
      const go = (to: (v: number) => number) => { e.preventDefault(); if (!e.repeat) setScene(to); };
      if (k === "ArrowRight" || k === "PageDown" || k === " ") go((v) => Math.min(last, v + 1));
      else if (k === "ArrowLeft" || k === "PageUp") go((v) => Math.max(0, v - 1));
      else if (k === "Home") go(() => 0);
      else if (k === "End") go(() => last);
      else if (k === "l" || k === "L") { if (!e.repeat) { setMouse(point()); setSpot(true); } }
      else if (k === "z" || k === "Z") { if (!e.repeat) { const pt = point(); setOrigin(originFor(pt.x, pt.y)); setZoom((z) => !z); } }
      else if (k === "m" || k === "M") { if (!e.repeat) { const next: EotMotion = getEotMotion() === "on" ? "off" : "on"; setEotMotion(next); setToast((t) => ({ n: (t?.n ?? 0) + 1, text: next === "on" ? "Animations on" : "Animations off" })); } }
      else if (k === "Escape") { e.preventDefault(); if (!e.repeat) dismiss(); }
    };
    const onUp = (e: KeyboardEvent) => { if (e.key === "l" || e.key === "L") setSpot(false); };
    const onBlurWin = () => setSpot(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onUp);
    window.addEventListener("blur", onBlurWin);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("keyup", onUp); window.removeEventListener("blur", onBlurWin); };
  }, [last, dismiss]);
  useEffect(() => { setZoom(false); setEotOpen(null); }, [scene]);
  // The M toast shows for 1.5s
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 1500);
    return () => window.clearTimeout(id);
  }, [toast]);
  // The shortcut hint fades after two seconds without input and returns on the next key or pointer move
  useEffect(() => {
    let id = 0;
    const wake = () => { setIdle(false); window.clearTimeout(id); id = window.setTimeout(() => setIdle(true), 2000); };
    wake();
    window.addEventListener("mousemove", wake);
    window.addEventListener("keydown", wake);
    window.addEventListener("pointerdown", wake);
    return () => { window.clearTimeout(id); window.removeEventListener("mousemove", wake); window.removeEventListener("keydown", wake); window.removeEventListener("pointerdown", wake); };
  }, []);
  const shell: React.CSSProperties = { background: "radial-gradient(ellipse at 70% 20%, #12305A 0%, #0B1A33 55%, #071021 100%)", color: "#E2EAF2", display: "flex", flexDirection: "column", fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif" };
  const id = eotSceneIds[scene];
  return (
    <div ref={boxRef} onMouseMove={onMove} role="dialog" aria-modal="true" aria-label="EOT AIM 28 presentation" tabIndex={-1} data-eot-motion={reduced ? "off" : "on"} style={{ position: "fixed", inset: 0, zIndex: 1000, ...shell, outline: "none" }}>
      <style>{EOT_CSS}</style>
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", backgroundImage: "radial-gradient(rgba(184,200,218,0.14) 1px, transparent 1.2px)", backgroundSize: "26px 26px", WebkitMaskImage: "radial-gradient(ellipse at 75% 25%, black 0%, transparent 70%)", maskImage: "radial-gradient(ellipse at 75% 25%, black 0%, transparent 70%)" }} />
      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 32px" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 10, fontSize: 16, fontWeight: 600, color: "#B8C8DA" }}><BoltGlyphIcon kind="bolt" size={20} />{"Bolt PaaS · EOT AIM 28"}</span>
        <BoltButton onClick={() => dismiss()} aria-label={zoom ? "Leave zoom" : eotOpen ? "Close the open card" : "Exit presentation"} style={{ background: "transparent", padding: "8px 12px" }}><span style={{ fontSize: 16, fontWeight: 500, color: "#B8C8DA" }}>Esc</span><BoltIcon kind="close" /></BoltButton>
      </div>
      <div ref={stageRef} data-eot-stage data-eot-zoom={zoom ? "on" : "off"} onMouseMove={onStageMove} style={{ position: "relative", flex: 1, minHeight: 0, overflow: "hidden" }}>
        <div ref={zoomRef} data-eot-zoomlayer style={{ position: "absolute", inset: 0, transform: zoom ? "scale(1.8)" : "none", transformOrigin: origin, transition: reduced ? "none" : "transform 0.35s cubic-bezier(.2,.7,.2,1)" }}>
          <EotFitCanvas key={id}><EotScene id={id} open={eotOpen} onToggle={(c) => setEotOpen((cur) => (cur === c ? null : c))} /></EotFitCanvas>
        </div>
      </div>
      <div aria-hidden="true" data-eot-spot={spot ? "on" : "off"} style={{ position: "fixed", inset: 0, zIndex: 1001, pointerEvents: "none", opacity: spot ? 1 : 0, transition: reduced ? "none" : "opacity 0.2s ease", background: `radial-gradient(circle at ${mouse.x}px ${mouse.y}px, transparent 0, transparent 130px, rgba(2,6,16,0.86) 190px)` }} />
      <div role="status" aria-live="polite" data-eot-toast style={{ position: "fixed", left: 0, right: 0, bottom: 84, zIndex: 1002, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
        {toast && <span style={{ padding: "10px 18px", borderRadius: 10, background: "#0F2A52", border: "1px solid #B8C8DA66", color: "#FFFFFF", fontSize: 18, lineHeight: "24px", fontWeight: 600, boxShadow: "0 8px 24px rgba(0,0,0,0.35)" }}>{toast.text}</span>}
      </div>
      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "4px 32px 12px", gap: 16 }}>
        <BoltButton onClick={() => setScene((v) => Math.max(0, v - 1))} disabled={scene === 0} aria-label="Previous scene" style={{ background: "transparent", opacity: scene === 0 ? 0.35 : 1, padding: "8px 12px" }}><span style={{ display: "inline-flex", transform: "rotate(180deg)" }}><BoltIcon kind="arrow" /></span></BoltButton>
        <div style={{ display: "flex", alignItems: "center" }}>
          {eotSceneIds.map((sid, j) => (
            <button key={sid} type="button" data-eot-dot aria-label={`Go to scene ${j + 1}`} aria-current={j === scene ? "step" : undefined} onClick={() => setScene(j)} style={{ width: j === scene ? 44 : 32, height: 44, flexShrink: 0, display: "inline-flex", alignItems: "center", justifyContent: "center", border: "none", padding: 0, background: "transparent", cursor: "pointer" }}>
              <span style={{ display: "block", width: j === scene ? 30 : 10, height: 10, borderRadius: 5, background: j === scene ? BOLT_COLOR : "rgba(184,200,218,0.35)", transition: reduced ? "none" : "width 0.3s ease, background 0.3s ease" }} />
            </button>
          ))}
          <span style={{ marginLeft: 12, fontSize: 16, color: "#B8C8DA", fontVariantNumeric: "tabular-nums" }}>{`${scene + 1} / ${eotSceneIds.length}`}</span>
          <span data-eot-hintline={idle ? "idle" : "awake"} style={{ marginLeft: 8, fontSize: 16, color: "#B8C8DA", opacity: idle ? 0 : 1, whiteSpace: "nowrap", transition: reduced ? "none" : "opacity 300ms ease-out" }}>{"· ← → navigate · hold L spotlight · Z zoom · M animations"}</span>
        </div>
        <BoltButton onClick={() => setScene((v) => Math.min(last, v + 1))} disabled={scene === last} aria-label="Next scene" style={{ background: "transparent", opacity: scene === last ? 0.35 : 1, padding: "8px 12px" }}><BoltIcon kind="arrow" /></BoltButton>
      </div>
    </div>
  );
}

function BoltPresenter({ onExit, onNavigate, deck = "bolt", start = 0, print = false }: { onExit: () => void; onNavigate: Navigate; deck?: "bolt" | "data" | "full"; start?: number; print?: boolean }) {
  const [scene, setScene] = useState(start);
  const boxRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [mouse, setMouse] = useState({ x: -999, y: -999 });
  const [origin, setOrigin] = useState("50% 50%");
  const mouseRef = useRef({ x: -999, y: -999 });
  const liveRef = useRef({ spot: false, zoom: false });
  liveRef.current = { spot, zoom };
  const originFor = (x: number, y: number) => {
    const outer = stageRef.current, inner = zoomRef.current;
    if (!outer || !inner) return "50% 50%";
    const r = outer.getBoundingClientRect();
    return `${x - r.left + outer.scrollLeft - inner.offsetLeft}px ${y - r.top + outer.scrollTop - inner.offsetTop}px`;
  };
  const onMove = (ev: React.MouseEvent) => {
    mouseRef.current = { x: ev.clientX, y: ev.clientY };
    if (liveRef.current.spot) setMouse({ x: ev.clientX, y: ev.clientY });
    if (liveRef.current.zoom) setOrigin(originFor(ev.clientX, ev.clientY));
  };
  const rise = (delay: number): React.CSSProperties => ({ animation: `boltRise 0.7s cubic-bezier(.2,.7,.2,1) ${delay}s both` });
  const eyebrow = (text: string) => <p className="bolt-anim" style={{ ...rise(0), fontFamily: "'JetBrains Mono', monospace", fontSize: 18, fontWeight: 600, letterSpacing: 1.6, textTransform: "uppercase", color: BOLT_COLOR, margin: "0 0 14px" }}>{text}</p>;
  const title = (text: string) => <h2 className="bolt-anim" style={{ ...rise(0.08), fontSize: "clamp(36px, 4.6vw, 60px)", lineHeight: 1.1, letterSpacing: -1, color: "#FFFFFF", margin: "0 0 32px" }}>{text}</h2>;
  const boltScenes: { id: string; render: () => React.ReactNode }[] = [
    { id: "title", render: () => (
      <div style={{ display: "flex", gap: 48, alignItems: "center", flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 520px" }}>
          {eyebrow("Bolt PaaS · Application layer")}
          <h2 className="bolt-anim" style={{ ...rise(0.08), fontSize: "clamp(44px, 6vw, 80px)", lineHeight: 1.05, letterSpacing: -1.5, color: "#FFFFFF", margin: 0 }}>Build in weeks,<br />not months.</h2>
          <p className="bolt-anim" style={{ ...rise(0.2), fontSize: 24, lineHeight: 1.5, color: "#D0DAE6", margin: "24px 0 0", maxWidth: 620 }}>{"Business experts, product owners and engineers build with Claude Code and ship on McKesson’s governed AWS platform."}</p>
        </div>
        <div className="bolt-anim" style={{ ...rise(0.3), flex: "0 1 460px" }}><BoltHeroStack autoExplode maxWidth={460} /></div>
      </div>
    ) },
    { id: "speed", render: () => (
      <div>
        {eyebrow("01 · Why")}
        {title("From ~6 months to 2–4 weeks")}
        <div className="bolt-anim" style={rise(0.15)}><BoltKpis big /></div>
        <div className="bolt-anim" style={{ ...rise(0.3), marginTop: 36 }}><BoltTimeBar big /></div>
      </div>
    ) },
    { id: "handoffs", render: () => (
      <div>
        {eyebrow("01 · Why")}
        {title("Business expertise, fewer handoffs")}
        <div className="bolt-anim" style={rise(0.15)}><BoltSplitCompare /></div>
      </div>
    ) },
    { id: "proof", render: () => (
      <div>
        {eyebrow("02 · Proof")}
        {title("Nine applications in under 6 months")}
        <div className="bolt-anim" style={rise(0.15)}><BoltProofTimeline big /></div>
        <div className="bolt-anim" style={{ ...rise(0.3), marginTop: 28 }}><BoltSnapshot big tilesOnly /></div>
      </div>
    ) },
    { id: "team", render: () => (
      <div>
        {eyebrow("02 · Proof")}
        {title("Built by a concentrated core team")}
        <div className="bolt-anim" style={rise(0.15)}><BoltSnapshot big cardsOnly /></div>
      </div>
    ) },
    { id: "stack", render: () => (
      <div>
        {eyebrow("03 · How")}
        {title("Build. Review. Run on Bolt.")}
        <div className="bolt-anim" style={rise(0.15)}><BoltStackDiagram onNavigate={onNavigate} /></div>
      </div>
    ) },
    { id: "harness", render: () => (
      <div>
        {eyebrow("03 · How")}
        {title("The harness is the product")}
        <p className="bolt-anim" style={{ ...rise(0.12), fontSize: 22, lineHeight: 1.5, color: "#D0DAE6", margin: "-12px 0 28px", maxWidth: 900 }}>{"Every app inherits the same enterprise layers by default, so builders start from governed software, not a blank page."}</p>
        <div className="bolt-anim" style={rise(0.2)}><BoltHarness hideIntro /></div>
      </div>
    ) },
    { id: "build", render: () => (
      <div>
        {eyebrow("Live demo")}
        {title("Watch a business owner build")}
        <div className="bolt-anim" style={rise(0.15)}><BoltLiveBuild autoStart big onShip={() => setScene((v) => v + 1)} /></div>
      </div>
    ) },
    { id: "ship", render: () => (
      <div>
        {eyebrow("Live demo")}
        {title("Then ship it")}
        <div className="bolt-anim" style={rise(0.15)}><BoltShipDemo autoStart big /></div>
      </div>
    ) },
    { id: "who", render: () => (
      <div>
        {eyebrow("04 · Who")}
        <h2 className="bolt-anim" style={{ ...rise(0.08), fontSize: "clamp(32px, 3.6vw, 48px)", lineHeight: 1.1, letterSpacing: -0.8, color: "#FFFFFF", margin: "0 0 24px" }}>Choose the ownership. Bolt runs the platform.</h2>
        <div className="bolt-anim" style={rise(0.15)}><BoltEngagementMatrix compact /></div>
      </div>
    ) },
    { id: "builders", render: () => (
      <div>
        {eyebrow("05 · Builders")}
        {title("Four steps to Full Stack Builder certification")}
        <div className="bolt-anim" style={rise(0.15)}><BoltBuilders autoFill /></div>
      </div>
    ) },
    { id: "next", render: () => (
      <div>
        {eyebrow("06 · What's next")}
        {title("From code generation to a full operating model")}
        <div className="bolt-anim" style={rise(0.15)}><BoltNext big /></div>
      </div>
    ) },
    { id: "close", render: () => (
      <div style={{ textAlign: "center", maxWidth: 980, margin: "0 auto" }}>
        <div className="bolt-anim" style={{ ...rise(0), display: "inline-flex", marginBottom: 28 }}><BoltGlyphIcon kind="bolt" size={64} /></div>
        <h2 className="bolt-anim" style={{ ...rise(0.1), fontSize: "clamp(40px, 5.4vw, 72px)", lineHeight: 1.1, letterSpacing: -1.2, color: "#FFFFFF", margin: 0 }}>Domain experts build the tools.</h2>
        <p className="bolt-anim" style={{ ...rise(0.3), fontSize: 28, lineHeight: 1.5, color: BOLT_COLOR, margin: "24px 0 0" }}>Engineers own the platform, guardrails and review gate.</p>
      </div>
    ) },
  ];
  const dataScenes: { id: string; render: () => React.ReactNode }[] = [
    { id: "title", render: () => (
      <div style={{ display: "flex", gap: 48, alignItems: "center", flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 520px" }}>
          {eyebrow("Bolt PaaS · Data layer")}
          <h2 className="bolt-anim" style={{ ...rise(0.08), fontSize: "clamp(44px, 5.6vw, 76px)", lineHeight: 1.05, letterSpacing: -1.5, color: "#FFFFFF", margin: 0 }}>{"Enterprise data,"}<br />{"turned into capabilities."}</h2>
          <p className="bolt-anim" style={{ ...rise(0.2), fontSize: 24, lineHeight: 1.5, color: "#D0DAE6", margin: "24px 0 0", maxWidth: 640 }}>{"A governed foundation where data products, analytics and AI are built once, reused everywhere and inherit enterprise controls by default."}</p>
        </div>
        <div className="bolt-anim" style={{ ...rise(0.3), flex: "0 1 460px" }}><BoltHeroStack autoExplode litLayer="data" maxWidth={460} /></div>
      </div>
    ) },
    { id: "foundation", render: () => (
      <div>
        {eyebrow("Bolt Data")}
        {title("Transforming enterprise data into business capabilities through intent")}
        <div className="bolt-anim" style={rise(0.15)}><DpHeroTiles big /></div>
      </div>
    ) },
    { id: "why", render: () => (<div>{eyebrow("01 · Why")}{title("Value trapped in silos")}<div className="bolt-anim" style={rise(0.15)}><DpRelayCompare /></div></div>) },
    { id: "domains", render: () => (<div>{eyebrow("02 · Domains")}{title("A connected enterprise data foundation")}<div className="bolt-anim" style={rise(0.15)}><DpDomainHub big /></div></div>) },
    { id: "reuse", render: () => (<div>{eyebrow("03 · Reuse")}{title("Build once, use everywhere")}<div className="bolt-anim" style={rise(0.15)}><DpReuse /></div></div>) },
    { id: "trust", render: () => (<div>{eyebrow("04 · Trust")}{title("Governance, compliance and legal by design")}<div className="bolt-anim" style={rise(0.15)}><DpTrust /></div></div>) },
    { id: "intent", render: () => (<div>{eyebrow("05 · Intent")}{title("One request, apps and data")}<div className="bolt-anim" style={rise(0.15)}><DpIntentDemo autoStart big /></div></div>) },
    { id: "flywheel", render: () => (<div>{eyebrow("06 · Flywheel")}{title("Value that compounds")}<div className="bolt-anim" style={rise(0.15)}><DpFlywheel /></div></div>) },
    { id: "close", render: () => (
      <div style={{ textAlign: "center", maxWidth: 1000, margin: "0 auto" }}>
        <div className="bolt-anim" style={{ ...rise(0), display: "inline-flex", marginBottom: 28 }}><BoltGlyphIcon kind="db" size={64} color={DP_COLOR} /></div>
        <h2 className="bolt-anim" style={{ ...rise(0.1), fontSize: "clamp(38px, 5vw, 66px)", lineHeight: 1.1, letterSpacing: -1.2, color: "#FFFFFF", margin: 0 }}>{"A connected, governed healthcare intelligence ecosystem."}</h2>
        <p className="bolt-anim" style={{ ...rise(0.3), fontSize: 28, lineHeight: 1.5, color: DP_COLOR, margin: "24px 0 0" }}>{"Ideas become applications, data products and AI through one experience."}</p>
      </div>
    ) },
  ];
  const pick = (list: { id: string; render: () => React.ReactNode }[], ids: string[], prefix: string) => ids.map((id) => { const f = list.find((x) => x.id === id); if (!f) throw new Error(id); return { id: prefix + id, render: f.render }; });
  const fullScenes = [
    ...pick(boltScenes, ["title", "speed", "proof"], "b-"),
    { id: "b-build", render: () => (<div>{eyebrow("Live demo")}{title("Watch a business owner build")}<div className="bolt-anim" style={rise(0.15)}><BoltLiveBuild autoStart big /></div></div>) },
    ...pick(boltScenes, ["who", "close"], "b-"),
    ...pick(dataScenes, ["title", "why", "domains", "reuse", "intent", "close"], "d-"),
  ];
  const scenes = deck === "full" ? fullScenes : deck === "data" ? dataScenes : boltScenes;
  const isDataAt = (i: number) => deck === "data" || (deck === "full" && scenes[i].id.startsWith("d-"));
  const last = scenes.length - 1;
  useEffect(() => {
    if (print) return;
    boxRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const el = document.documentElement;
    if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
    const onFs = () => { if (!document.fullscreenElement) onExit(); };
    document.addEventListener("fullscreenchange", onFs);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("fullscreenchange", onFs);
      if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
    };
  }, [onExit, print]);
  useEffect(() => {
    if (print) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") { e.preventDefault(); setScene((v) => Math.min(last, v + 1)); }
      else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); setScene((v) => Math.max(0, v - 1)); }
      else if (e.key === "Home") setScene(0);
      else if (e.key === "End") setScene(last);
      else if (e.key === "l" || e.key === "L") { if (!e.repeat) { setMouse(mouseRef.current); setSpot(true); } }
      else if (e.key === "z" || e.key === "Z") { if (!e.repeat) { setOrigin(originFor(mouseRef.current.x, mouseRef.current.y)); setZoom((z) => !z); } }
      else if (e.key === "Escape") { if (liveRef.current.zoom) setZoom(false); else onExit(); }
    };
    const onUp = (e: KeyboardEvent) => { if (e.key === "l" || e.key === "L") setSpot(false); };
    const onBlurWin = () => setSpot(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onUp);
    window.addEventListener("blur", onBlurWin);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("keyup", onUp); window.removeEventListener("blur", onBlurWin); };
  }, [last, onExit, print]);
  useEffect(() => { setZoom(false); }, [scene]);
  const shell: React.CSSProperties = { background: "radial-gradient(ellipse at 70% 20%, #12305A 0%, #0B1A33 55%, #071021 100%)", color: "#E2EAF2", display: "flex", flexDirection: "column", fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif" };
  // One presenter frame for scene i. The live overlay shows the current scene; print mode stacks every scene with controls hidden (layout kept).
  const frame = (i: number, live: boolean) => {
    const dataI = isDataAt(i);
    const hide: React.CSSProperties | undefined = live ? undefined : { visibility: "hidden" };
    return (
      <>
        <div aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", backgroundImage: "radial-gradient(rgba(184,200,218,0.14) 1px, transparent 1.2px)", backgroundSize: "26px 26px", WebkitMaskImage: "radial-gradient(ellipse at 75% 25%, black 0%, transparent 70%)", maskImage: "radial-gradient(ellipse at 75% 25%, black 0%, transparent 70%)" }} />
        <div style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 32px" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 10, fontSize: 16, fontWeight: 600, color: "#B8C8DA" }}><BoltGlyphIcon kind={dataI ? "db" : "bolt"} size={20} color={dataI ? DP_COLOR : BOLT_COLOR} />{deck === "full" ? "Bolt PaaS \u00B7 " + (dataI ? "Bolt Data" : "Bolt Build") : dataI ? "Bolt Data" : "Bolt Build"}</span>
          <BoltButton onClick={onExit} aria-label="Exit presentation" style={{ background: "transparent", padding: "8px 12px", ...hide }}><span style={{ fontSize: 14, fontWeight: 500, color: "#B8C8DA" }}>Esc</span><BoltIcon kind="close" /></BoltButton>
        </div>
        <div ref={live ? stageRef : undefined} style={{ position: "relative", flex: 1, display: "flex", alignItems: "center", overflowY: live && zoom ? "hidden" : "auto", overflowX: "hidden" }}>
          <div ref={live ? zoomRef : undefined} style={{ width: "100%", transform: live && zoom ? "scale(1.8)" : "none", transformOrigin: origin, transition: "transform 0.35s cubic-bezier(.2,.7,.2,1)" }}>
            <div key={scenes[i].id} style={{ width: "100%", maxWidth: 1240, margin: "0 auto", padding: "8px 48px 32px", boxSizing: "border-box" }}>{scenes[i].render()}</div>
          </div>
        </div>
        {live && <div aria-hidden="true" style={{ position: "fixed", inset: 0, zIndex: 1001, pointerEvents: "none", opacity: spot ? 1 : 0, transition: "opacity 0.2s ease", background: `radial-gradient(circle at ${mouse.x}px ${mouse.y}px, transparent 0, transparent 130px, rgba(2,6,16,0.86) 190px)` }} />}
        <div style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 32px 24px", gap: 16, ...hide }}>
          <BoltButton onClick={() => setScene((v) => Math.max(0, v - 1))} disabled={i === 0} aria-label="Previous scene" style={{ background: "transparent", opacity: i === 0 ? 0.35 : 1, padding: "8px 12px" }}><span style={{ display: "inline-flex", transform: "rotate(180deg)" }}><BoltIcon kind="arrow" /></span></BoltButton>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            {scenes.map((sc, j) => (
              <button key={sc.id} type="button" aria-label={`Go to scene ${j + 1}`} aria-current={j === i ? "step" : undefined} onClick={() => setScene(j)} style={{ width: j === i ? 30 : 10, height: 10, borderRadius: 5, border: "none", padding: 0, cursor: "pointer", background: j === i ? (deck === "full" && sc.id.startsWith("d-") ? DP_COLOR : BOLT_COLOR) : "rgba(184,200,218,0.35)", transition: "width 0.3s ease, background 0.3s ease" }} />
            ))}
            <span style={{ marginLeft: 12, fontSize: 14, color: "#7F93AE", fontVariantNumeric: "tabular-nums" }}>{`${i + 1} / ${scenes.length} · ← → navigate · hold L spotlight · Z zoom`}</span>
          </div>
          <BoltButton onClick={() => setScene((v) => Math.min(last, v + 1))} disabled={i === last} aria-label="Next scene" style={{ background: "transparent", opacity: i === last ? 0.35 : 1, padding: "8px 12px" }}><BoltIcon kind="arrow" /></BoltButton>
        </div>
      </>
    );
  };
  if (print) {
    const month = new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" });
    return (
      <div className="bolt-print">
        <style>{BOLT_PRINT_CSS}</style>
        <div className="bolt-print-toolbar">
          <BoltButton onClick={() => window.print()} style={{ background: BOLT_COLOR, color: "#0B1A33", borderColor: BOLT_COLOR }}><span>Print / Save as PDF</span></BoltButton>
          <span>In Chrome: Destination → Save as PDF. Margins and headers are set automatically.</span>
        </div>
        {scenes.map((sc, i) => (
          <section key={sc.id} className="bolt-print-page" aria-label={`Page ${i + 1} of ${scenes.length}`} style={shell}>
            {frame(i, false)}
            <div className="bolt-print-footer">{`McKesson Internal · Bolt PaaS · ${month} · ${i + 1} / ${scenes.length}`}</div>
          </section>
        ))}
      </div>
    );
  }
  return (
    <div ref={boxRef} onMouseMove={onMove} role="dialog" aria-modal="true" aria-label={deck === "full" ? "Bolt PaaS presentation" : deck === "data" ? "Bolt Data presentation" : "Bolt Build presentation"} tabIndex={-1} style={{ position: "fixed", inset: 0, zIndex: 1000, ...shell, outline: "none" }}>
      {frame(scene, true)}
    </div>
  );
}

const SectionTitle = ({ num, label, title, sub, color, icon }: { num: string; label: string; title: string; sub?: string; color: string; icon?: BoltGlyph }) => (
  <header style={{ marginBottom: 24, display: "flex", gap: 18, alignItems: "flex-start" }}>
    {icon && (
      <span aria-hidden="true" style={{ flexShrink: 0, width: 52, height: 52, borderRadius: 14, display: "inline-flex", alignItems: "center", justifyContent: "center", background: `${color}1A`, border: `1px solid ${color}59`, boxShadow: `0 0 24px ${color}1F` }}>
        <BoltGlyphIcon kind={icon} size={26} color={color} />
      </span>
    )}
    <div>
      <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 15, fontWeight: 600, letterSpacing: 1.2, textTransform: "uppercase", color, margin: "0 0 8px" }}>{num + " / " + label}</p>
      <h2 id={`bolt-${num}-title`} tabIndex={-1} style={{ fontSize: "clamp(26px, 3vw, 30px)", fontWeight: 700, color: "#FFFFFF", lineHeight: 1.25, margin: 0 }}>{title}</h2>
      {sub && <p style={{ fontSize: 17, color: "#D0DAE6", margin: "10px 0 0", lineHeight: 1.6, maxWidth: 850 }}>{sub}</p>}
    </div>
  </header>
);

const boltSections = [
  { id: "why", label: "Why" },
  { id: "proof", label: "Proof" },
  { id: "how", label: "How" },
  { id: "who", label: "Roles" },
  { id: "builders", label: "Builders" },
  { id: "next", label: "Next" },
];

// Stable controls retain focus when their disclosure state changes.
function BoltButton({ children, style, onFocus, onBlur, onPointerEnter, onPointerLeave, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  return (
    <button {...props} type="button"
      onFocus={(event) => { setFocused(true); onFocus?.(event); }}
      onBlur={(event) => { setFocused(false); onBlur?.(event); }}
      onPointerEnter={(event) => { setHovered(true); onPointerEnter?.(event); }}
      onPointerLeave={(event) => { setHovered(false); onPointerLeave?.(event); }}
      style={{ fontFamily: "inherit", fontSize: 16, fontWeight: 600, lineHeight: 1.45, color: "#E2EAF2", cursor: "pointer", minHeight: 44, background: "rgba(16,34,66,0.6)", border: "1px solid rgba(184,200,218,0.45)", borderRadius: 8, padding: "10px 14px", display: "inline-flex", alignItems: "center", justifyContent: "space-between", gap: 12, textAlign: "left", ...style, outline: focused ? "3px solid #FFFFFF" : "3px solid transparent", outlineOffset: 3, boxShadow: hovered ? `inset 0 0 0 1px ${BOLT_COLOR}` : style?.boxShadow }}>
      {children}
    </button>
  );
}

function BoltIcon({ kind = "chevron", expanded = false }: { kind?: "chevron" | "arrow" | "close" | "down"; expanded?: boolean }) {
  return (
    <svg aria-hidden="true" focusable="false" width="18" height="18" viewBox="0 0 24 24" style={{ flexShrink: 0, transform: kind === "chevron" && expanded ? "rotate(180deg)" : undefined }}>
      <path d={kind === "down" ? "M12 4v16m-6-6 6 6 6-6" : kind === "arrow" ? "M4 12h16m-6-6 6 6-6 6" : kind === "close" ? "m6 6 12 12M18 6 6 18" : "m6 9 6 6 6-6"} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const boltProcessPaths = [
  { id: "traditional", title: "Traditional development", note: "4+ handoffs across teams", steps: [
    { name: "Requirements", owner: "Business to Product", time: "3–4 weeks" },
    { name: "Business Case", owner: "Investment approval", time: "4–6 weeks" },
    { name: "Prototyping", owner: "Product to Engineering", time: "4–6 weeks" },
    { name: "Build & Test", owner: "Engineering + QA", time: "8–12 weeks" },
    { name: "Deploy", owner: "Stabilization", time: "2–4 weeks" },
  ] },
  { id: "bolt", title: "Builder-led with Bolt", note: "Builder owns the work through review", steps: [
    { name: "Build Prototype", owner: "Builder + Claude Code", time: "1–2 weeks" },
    { name: "Iterate", owner: "Live user feedback", time: "1–2 weeks" },
    { name: "AI + Engineer Review", owner: "Production review gate", time: "2–3 days" },
    { name: "Bolt Deploy", owner: "Git to AWS", time: "1–2 days" },
  ] },
];

function BoltStackDiagram({ onNavigate }: { onNavigate: Navigate }) {
  const [activeTile, setActiveTile] = useState<string | null>(null);
  const renderTile = (id: string, name: string, panelId: string) => (
    <BoltButton key={id} id={`bolt-tile-${id}`} aria-expanded={activeTile === id} aria-controls={panelId} onClick={() => setActiveTile(activeTile === id ? null : id)} style={{ color: activeTile === id ? "#FFFFFF" : "#E2EAF2", borderColor: activeTile === id ? BOLT_COLOR : "rgba(184,200,218,0.45)", background: activeTile === id ? "rgba(45,212,191,0.12)" : "rgba(16,34,66,0.6)" }}>
      <span>{name}</span><BoltIcon expanded={activeTile === id} />
    </BoltButton>
  );
  return (
    <Card style={{ padding: "8px clamp(16px, 2.5vw, 24px) 20px" }}>
      <div style={{ position: "relative", paddingLeft: 30 }}>
      <div aria-hidden="true" style={{ position: "absolute", left: 9, top: 30, bottom: 30, width: 2, borderRadius: 1, background: `linear-gradient(#3B82F6, #F59E0B, ${BOLT_COLOR}, #10B981)`, opacity: 0.55 }}>
        <span className="bolt-anim" style={{ position: "absolute", left: -5, width: 12, height: 12, borderRadius: "50%", background: BOLT_COLOR, boxShadow: `0 0 12px ${BOLT_COLOR}`, animation: "boltFlow 3.6s ease-in-out infinite" }} />
      </div>
      {boltStack.map((layer, index) => {
        const selectedItem = layer.items.find((item, itemIndex) => activeTile === `${layer.id}-${itemIndex}`);
        const selectedIntel = layer.id === "run" ? intelligenceLayer.find((item) => activeTile === `intel-${item.id}`) : undefined;
        const selected = selectedItem || selectedIntel;
        const panelId = `bolt-stack-${layer.id}-detail`;
        return (
          <div key={layer.id} style={{ padding: "24px 0", borderBottom: "1px solid rgba(184,200,218,0.16)" }}>
            <div style={{ display: "flex", gap: "20px 28px", flexWrap: "wrap", alignItems: "flex-start" }}>
              <div style={{ flex: "0 1 225px", display: "flex", gap: 12 }}>
                <span aria-hidden="true" style={{ color: BOLT_COLOR, fontSize: 16, fontFamily: "'JetBrains Mono', monospace", paddingTop: 2 }}>{"0" + (index + 1)}</span>
                <div><h3 style={{ fontSize: 20, lineHeight: 1.3, color: "#FFFFFF", margin: 0 }}>{layer.step}</h3><p style={{ fontSize: 16, lineHeight: 1.5, color: "#B8C8DA", margin: "6px 0 0" }}>{layer.note}</p></div>
              </div>
              <div style={{ flex: "1 1 460px", minWidth: 0 }}>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>{layer.items.map((item, itemIndex) => renderTile(`${layer.id}-${itemIndex}`, item.name, panelId))}</div>
                {layer.id === "run" && (
                  <div style={{ marginTop: 18 }}>
                    <p style={{ color: "#B8C8DA", fontSize: 15, margin: "0 0 8px" }}>Intelligence Services</p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{intelligenceLayer.map((item) => renderTile(`intel-${item.id}`, item.title, panelId))}</div>
                  </div>
                )}
              </div>
            </div>
            <div id={panelId} hidden={!selected} role="region" aria-labelledby={selected ? `bolt-tile-${activeTile}` : undefined} style={{ marginTop: 18, borderLeft: `3px solid ${BOLT_COLOR}`, padding: "4px 0 4px 18px", color: "#E2EAF2", fontSize: 16, lineHeight: 1.6 }}>
              {selectedItem && <p style={{ margin: 0 }}>{selectedItem.desc}</p>}
              {selectedIntel && <><ul style={{ margin: 0, paddingLeft: 20, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))", gap: "6px 28px" }}>{selectedIntel.capabilities.map((capability) => <li key={capability}>{capability}</li>)}</ul><p style={{ margin: "12px 0 0", color: "#B8C8DA" }}>{"Used by: " + selectedIntel.usedBy.join(", ")}</p></>}
            </div>
          </div>
        );
      })}
      <BoltButton onClick={() => onNavigate("dataplatform")} style={{ width: "100%", marginTop: 20, background: "rgba(45,212,191,0.08)", borderColor: BOLT_COLOR, color: BOLT_COLOR, padding: "16px 18px" }}>
        <span style={{ display: "flex", gap: "4px 16px", alignItems: "baseline", flexWrap: "wrap" }}><span style={{ color: "#FFFFFF", fontSize: 18 }}>Bolt Data foundation</span><span style={{ fontWeight: 400, color: "#D0DAE6", fontSize: 16 }}>Eight governed data domains</span></span><BoltIcon kind="arrow" />
      </BoltButton>
      </div>
    </Card>
  );
}

// Where partner work hands off to Bolt, in role columns (shared counts as half)
const engBoundary = (cells: EngCell[]) => cells.reduce((n, c) => n + (c === "partner" ? 1 : c === "shared" ? 0.5 : 0), 0);

// scaled: set when the matrix sits inside a CSS-scaled canvas, so the handoff line is measured in layout pixels. Off by default.
function BoltEngagementMatrix({ compact = false, scaled = false }: { compact?: boolean; scaled?: boolean }) {
  const [activeModel, setActiveModel] = useState<string | null>(null);
  const [scrollFocused, setScrollFocused] = useState(false);
  const [hoverRole, setHoverRole] = useState<number | null>(null);
  const [revealRef, inView] = useInViewOnce<HTMLDivElement>(0.3);
  const [motionOk, setMotionOk] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);
  const [geo, setGeo] = useState<{ w: number; h: number; rows: { top: number; bottom: number }[] } | null>(null);
  useEffect(() => { setMotionOk(!prefersReducedMotion()); }, []);
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const measure = () => {
      const wr = wrap.getBoundingClientRect();
      const k = scaled && wrap.offsetWidth ? wr.width / wrap.offsetWidth : 1; // on-screen px per layout px
      const rows = rowRefs.current.map((r) => {
        if (!r) return { top: 0, bottom: 0 };
        const b = r.getBoundingClientRect();
        return { top: (b.top - wr.top) / k, bottom: (b.bottom - wr.top) / k };
      });
      setGeo({ w: wr.width / k, h: wr.height / k, rows });
    };
    measure();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    ro?.observe(wrap);
    return () => ro?.disconnect();
  }, [activeModel, scaled]);
  const handoffPath = (() => {
    if (!geo || geo.rows.length !== boltEngagementModels.length) return "";
    const x = (k: number) => geo.w * (0.24 + 0.135 * k);
    const pts = boltEngagementModels.map((m) => x(engBoundary(m.cells)));
    let d = `M ${pts[0]} ${geo.rows[0].top + 6}`;
    pts.forEach((px, i) => {
      if (i > 0) d += ` M ${pts[i - 1]} ${geo.rows[i].top} H ${px}`;
      d += ` V ${i < pts.length - 1 ? geo.rows[i].bottom : geo.rows[i].bottom - 6}`;
    });
    return d;
  })();
  const flipIn = (delay: number): React.CSSProperties => inView ? { animation: `boltFlip 0.55s ease-out ${delay}s both` } : { opacity: 0 };
  const teamColor = (cell: EngCell) => cell === "bolt" ? "#3B82F6" : cell === "partner" ? "#F59E0B" : "rgba(184,200,218,0.5)";
  const toggleModel = (id: string) => setActiveModel((current) => current === id ? null : id);

  return (
    <div ref={revealRef} style={{ minWidth: 0, maxWidth: "100%", background: "rgba(16,34,66,0.5)", border: "1px solid rgba(184,200,218,0.16)", borderRadius: 16, overflow: "hidden" }}>
      <p id="bolt-engagement-help" style={compact ? srOnly : { margin: 0, padding: "20px 24px 8px", fontSize: 16, lineHeight: 1.5, color: "#B8C8DA" }}>
        Select a model for responsibilities. Scroll the table sideways on smaller screens.
      </p>
      <div
        role="region"
        aria-label="Engagement model responsibilities"
        aria-describedby="bolt-engagement-help"
        tabIndex={0}
        onFocus={(event) => { if (event.target === event.currentTarget) setScrollFocused(true); }}
        onBlur={() => setScrollFocused(false)}
        style={{ overflowX: "auto", maxWidth: "100%", padding: "0 16px", outline: scrollFocused ? `3px solid ${BOLT_COLOR}` : "none", outlineOffset: -3 }}
      >
        <div ref={wrapRef} style={{ position: "relative", minWidth: 960 }}>
        {handoffPath && (
          <svg aria-hidden="true" width={geo ? geo.w : 0} height={geo ? geo.h : 0} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", overflow: "visible", zIndex: 0 }}>
            <defs>
              <linearGradient id="boltHandoffGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3B82F6" />
                <stop offset="55%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#F59E0B" />
              </linearGradient>
            </defs>
            <path d={handoffPath} fill="none" stroke="#F59E0B" strokeOpacity={0.18} strokeWidth={10} strokeLinejoin="round" pathLength={1} strokeDasharray="1" className="bolt-anim" style={{ strokeDashoffset: inView ? 0 : 1, transition: "stroke-dashoffset 1.8s cubic-bezier(.4,0,.2,1) 0.9s" }} />
            <path d={handoffPath} fill="none" stroke="url(#boltHandoffGrad)" strokeWidth={2.5} strokeLinejoin="round" pathLength={1} strokeDasharray="1" className="bolt-anim" style={{ strokeDashoffset: inView ? 0 : 1, transition: "stroke-dashoffset 1.8s cubic-bezier(.4,0,.2,1) 0.9s", filter: "drop-shadow(0 0 4px rgba(245,158,11,0.7))" }} />
            {motionOk && inView && (
              <circle r={5} fill="#FFFFFF" opacity={0} style={{ filter: `drop-shadow(0 0 6px ${BOLT_COLOR})` }}>
                <set attributeName="opacity" to="1" begin="2.8s" />
                <animateMotion dur="5s" begin="2.8s" repeatCount="indefinite" path={handoffPath} />
              </circle>
            )}
          </svg>
        )}
        <table style={{ position: "relative", zIndex: 1, width: "100%", tableLayout: "fixed", borderCollapse: "collapse", fontSize: 16, lineHeight: 1.45, textAlign: "left" }}>
          <caption style={compact ? srOnly : { textAlign: "left", color: "#E2EAF2", fontSize: 16, fontWeight: 600, padding: "12px 8px 16px" }}>Role ownership by engagement model</caption>
          <colgroup>
            <col style={{ width: "24%" }} />
            {boltEngagementRoles.map((role) => <col key={role} style={{ width: "13.5%" }} />)}
            <col style={{ width: "22%" }} />
          </colgroup>
          <thead>
            <tr>
              <th scope="col" style={{ padding: "12px 8px", color: "#B8C8DA", fontWeight: 600, borderBottom: "1px solid rgba(184,200,218,0.24)" }}>Engagement model</th>
              {boltEngagementRoles.map((role, roleIndex) => <th key={role} scope="col" onMouseEnter={() => setHoverRole(roleIndex)} onMouseLeave={() => setHoverRole(null)} style={{ padding: "12px 8px", color: hoverRole === roleIndex ? "#FFFFFF" : "#B8C8DA", fontWeight: 600, textAlign: "center", borderBottom: "1px solid rgba(184,200,218,0.24)", verticalAlign: "bottom", background: hoverRole === roleIndex ? "rgba(45,212,191,0.07)" : "transparent", transition: "background 0.2s ease, color 0.2s ease" }}><span style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}><span aria-hidden="true" className="bolt-anim" style={{ width: 40, height: 40, borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", background: "rgba(16,34,66,0.9)", border: `1px solid ${hoverRole === roleIndex ? BOLT_COLOR : "rgba(184,200,218,0.35)"}`, boxShadow: hoverRole === roleIndex ? `0 0 16px ${BOLT_COLOR}66` : "none", transform: hoverRole === roleIndex ? "translateY(-3px)" : "none", transition: "all 0.25s ease" }}><BoltGlyphIcon kind={(["briefcase", "code", "app", "server"] as BoltGlyph[])[roleIndex]} size={20} color="#D0DAE6" /></span><span style={{ display: "block", lineHeight: 1.35 }}>{role.split(" ").map((word) => <span key={word} style={{ display: "block" }}>{word}</span>)}</span></span></th>)}
              <th scope="col" style={{ padding: "12px 12px", color: "#B8C8DA", fontWeight: 600, borderBottom: "1px solid rgba(184,200,218,0.24)" }}>Examples</th>
            </tr>
          </thead>
          {boltEngagementModels.map((model, mi) => {
            const isActive = activeModel === model.id;
            const detailId = `bolt-engagement-detail-${model.id}`;
            const triggerId = `bolt-engagement-trigger-${model.id}`;
            return (
              <tbody key={model.id}>
                <tr ref={(el) => { rowRefs.current[mi] = el; }} onClick={() => toggleModel(model.id)} style={{ cursor: "pointer", background: isActive ? "rgba(45,212,191,0.08)" : "transparent", borderBottom: isActive ? "none" : "1px solid rgba(184,200,218,0.13)" }}>
                  <th scope="row" style={{ padding: "12px 4px", fontWeight: 600, textAlign: "left", verticalAlign: "middle" }}>
                    <BoltButton
                      id={triggerId}
                      type="button"
                      aria-expanded={isActive}
                      aria-controls={detailId}
                      onClick={(event) => { event.stopPropagation(); toggleModel(model.id); }}
                      style={{ width: "100%", padding: "10px 8px", borderColor: isActive ? BOLT_COLOR : "rgba(184,200,218,0.25)", background: "transparent", color: "#FFFFFF", textAlign: "left" }}
                    >
                      <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                        <span style={{ display: "block", fontSize: 16, lineHeight: 1.35 }}>
                          {model.name}
                          {model.abbr && <span style={{ display: "block", marginTop: 4, color: "#B8C8DA", fontSize: 15, fontWeight: 400 }}>{model.abbr}</span>}
                        </span>
                        <BoltIcon kind="chevron" expanded={isActive} />
                      </span>
                    </BoltButton>
                  </th>
                  {model.cells.map((cell, index) => (
                    <td key={boltEngagementRoles[index]} onMouseEnter={() => setHoverRole(index)} onMouseLeave={() => setHoverRole(null)} style={{ padding: "16px 6px", textAlign: "center", verticalAlign: "middle", background: hoverRole === index ? "rgba(45,212,191,0.07)" : "transparent", transition: "background 0.2s ease" }}>
                      <span className="bolt-anim" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 7, minWidth: 76, boxSizing: "border-box", padding: "7px 9px", borderRadius: 7, background: cell === "bolt" ? "rgba(23,42,82,0.92)" : cell === "partner" ? "rgba(58,44,24,0.92)" : "rgba(40,54,78,0.92)", border: `1.5px solid ${teamColor(cell)}`, fontSize: 16, fontWeight: 700, color: ENG_STYLES[cell].text, boxShadow: hoverRole === index || isActive ? `0 0 14px ${teamColor(cell)}66` : "none", ...flipIn(0.15 + mi * 0.18 + index * 0.07) }}>
                        {cell === "shared" && <span aria-hidden="true" style={{ display: "inline-flex", width: 14, height: 14, borderRadius: 3, overflow: "hidden", flexShrink: 0 }}><span style={{ width: "50%", background: "#3B82F6" }} /><span style={{ width: "50%", background: "#F59E0B" }} /></span>}
                        {ENG_STYLES[cell].label}
                      </span>
                    </td>
                  ))}
                  <td style={{ padding: "16px 12px", color: "#D0DAE6", fontSize: 16, verticalAlign: "middle" }}>{model.examples.join(", ")}</td>
                </tr>
                <tr id={detailId} hidden={!isActive}>
                  <td colSpan={6} style={{ padding: "4px 12px 24px", background: "rgba(45,212,191,0.08)", borderBottom: "1px solid rgba(184,200,218,0.2)" }}>
                    <div role="region" aria-labelledby={triggerId} className="bolt-anim" style={{ padding: "16px 16px 0", borderTop: "1px solid rgba(45,212,191,0.28)", animation: isActive ? "boltIn 0.35s ease-out both" : undefined }}>
                      <p style={{ margin: "0 0 18px", fontSize: 17, lineHeight: 1.6, color: "#E2EAF2" }}>{model.desc}</p>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 24 }}>
                        {(["partner", "bolt"] as EngCell[]).map((side) => {
                          const roles = boltEngagementRoles.flatMap((role, index) => model.cells[index] === side ? [role] : model.cells[index] === "shared" ? [`${role} (shared)`] : []);
                          return (
                            <div key={side} style={{ flex: "1 1 260px", borderLeft: `3px solid ${teamColor(side)}`, paddingLeft: 16 }}>
                              <div style={{ color: "#FFFFFF", fontSize: 16, fontWeight: 600, marginBottom: 8 }}>{side === "bolt" ? "Bolt team provides" : "Partner team provides"}</div>
                              {roles.length === 0 ? <p style={{ margin: 0, fontSize: 16, color: "#D0DAE6" }}>Nothing. Bolt covers every role.</p> : <ul style={{ margin: 0, paddingLeft: 20, color: "#D0DAE6", fontSize: 16, lineHeight: 1.7 }}>{roles.map((role) => <li key={role}>{role}</li>)}</ul>}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </td>
                </tr>
              </tbody>
            );
          })}
        </table>
        </div>
      </div>
      <p style={{ margin: 0, padding: "16px 24px 20px", color: "#B8C8DA", fontSize: 15, lineHeight: 1.6 }}>
        <strong style={{ color: "#E2EAF2" }}>Bolt</strong>{" = Bolt team provides · "}<strong style={{ color: "#E2EAF2" }}>Partner</strong>{" = Partner team provides · "}<strong style={{ color: "#E2EAF2" }}>Shared</strong>{" = both teams provide · "}<svg aria-hidden="true" width="26" height="10" style={{ verticalAlign: "middle", marginRight: 6 }}><path d="M1 5h24" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" /></svg><strong style={{ color: "#E2EAF2" }}>Handoff line</strong>{" = partner work to the left, Bolt to the right"}
      </p>
    </div>
  );
}


function BoltPaaSPage({ onNavigate }: { onNavigate: Navigate }) {
  const [showCompare, setShowCompare] = useState(false);
  const [presenting, setPresenting] = useState(false);
  const [shipTrigger, setShipTrigger] = useState(0);
  const shipBuiltApp = () => {
    setShipTrigger((n) => n + 1);
    document.getElementById("bolt-ship-demo")?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "center" });
  };
  const exitPresenter = React.useCallback(() => setPresenting(false), []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (presenting || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "p" || e.key === "P") { e.preventDefault(); setPresenting(true); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [presenting]);
  const sectionStyle: React.CSSProperties = { marginTop: 56, paddingTop: 48, borderTop: "1px solid rgba(184,200,218,0.16)", scrollMarginTop: 84 };
  const jump = (id: string, index: number) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "instant", block: "start" });
    document.getElementById(`bolt-0${index + 1}-title`)?.focus({ preventScroll: true });
  };
  return (
    <main id="bolt-page" style={{ maxWidth: 1100, margin: "0 auto", padding: "40px clamp(16px, 2.5vw, 24px) 48px", color: "#E2EAF2", fontSize: 16, lineHeight: 1.5 }}>
      <style>{BOLT_CSS}</style>
      <header style={{ position: "relative" }}>
        <div aria-hidden="true" style={{ position: "absolute", top: -40, left: 0, right: 0, height: 380, pointerEvents: "none", backgroundImage: "radial-gradient(rgba(184,200,218,0.22) 1px, transparent 1.2px)", backgroundSize: "22px 22px", WebkitMaskImage: "radial-gradient(ellipse 70% 80% at 75% 35%, black 10%, transparent 75%)", maskImage: "radial-gradient(ellipse 70% 80% at 75% 35%, black 10%, transparent 75%)" }} />
        <div style={{ position: "relative", display: "flex", gap: "16px 32px", alignItems: "center", flexWrap: "wrap", marginBottom: 24 }}>
          <div style={{ flex: "1 1 480px", minWidth: 0 }}>
            <p style={{ margin: "0 0 8px", fontFamily: "'JetBrains Mono', monospace", fontSize: 13, fontWeight: 600, letterSpacing: 1.4, textTransform: "uppercase", color: BOLT_COLOR }}>{"Bolt PaaS · Application layer"}</p>
            <div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
              <h1 style={{ fontSize: "clamp(34px, 4vw, 44px)", letterSpacing: -0.8, fontWeight: 700, color: "#FFFFFF", margin: 0, lineHeight: 1.15 }}>Bolt Build</h1>
              <BoltButton onClick={() => setPresenting(true)} aria-keyshortcuts="P" style={{ background: "rgba(45,212,191,0.12)", borderColor: BOLT_COLOR, color: BOLT_COLOR, padding: "6px 14px", minHeight: 38 }}>
                <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24"><path d="M7 4v16l13-8L7 4Z" fill="currentColor" /></svg>
                <span>Present</span><span style={{ fontSize: 12, fontWeight: 500, color: "#B8C8DA", border: "1px solid rgba(184,200,218,0.35)", borderRadius: 4, padding: "0 5px" }}>P</span>
              </BoltButton>
            </div>
            <p style={{ fontSize: 22, color: "#FFFFFF", fontWeight: 600, margin: "14px 0 0", maxWidth: 640, lineHeight: 1.4 }}>{"Turning business intent into governed enterprise software."}</p>
            <p style={{ fontSize: 18, color: "#D0DAE6", margin: "10px 0 0", maxWidth: 640, lineHeight: 1.55 }}>{"Business experts, product owners and engineers build with Claude Code and ship on McKesson’s governed AWS platform."}</p>
          </div>
          <div style={{ flex: "0 1 370px", minWidth: 260, marginLeft: "auto" }}>
            <BoltHeroStack onLayer={(layer) => layer === "apps" ? onNavigate("solutions") : layer === "data" ? onNavigate("dataplatform") : jump("how", 2)} />
          </div>
        </div>
        <BoltKpis />
        <nav aria-label="Bolt page sections" style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 20 }}>
          {boltSections.map((section, index) => <BoltButton key={section.id} onClick={() => jump(section.id, index)} style={{ background: "transparent", padding: "8px 14px" }}><span style={{ color: BOLT_COLOR, fontFamily: "'JetBrains Mono', monospace" }}>{"0" + (index + 1)}</span><span>{section.label}</span><BoltIcon kind="down" /></BoltButton>)}
        </nav>
      </header>

      <section id="why" aria-labelledby="bolt-01-title" style={sectionStyle}>
        <SectionTitle icon="bolt" num="01" label="Why" title="Business expertise, fewer handoffs" sub="The people who know the business build the software. Engineers own the production review gate." color={BOLT_COLOR} />
        <Reveal><BoltTimeBar /></Reveal>
        <Reveal delay={0.1}><BoltSplitCompare /></Reveal>
        <BoltButton id="bolt-comparison-trigger" aria-expanded={showCompare} aria-controls="bolt-comparison" onClick={() => setShowCompare(!showCompare)} style={{ marginTop: 12, color: BOLT_COLOR, background: "transparent" }}><span>{showCompare ? "Hide timing & full comparison" : "Show timing & full comparison"}</span><BoltIcon expanded={showCompare} /></BoltButton>
        <div id="bolt-comparison" hidden={!showCompare} role="region" aria-labelledby="bolt-comparison-trigger" style={{ marginTop: 16 }}>
          <Card style={{ padding: "clamp(16px, 2.5vw, 24px)" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 290px), 1fr))", gap: 28, marginBottom: 24 }}>
              {boltProcessPaths.map((path) => <div key={path.id}><h3 style={{ fontSize: 18, color: "#FFFFFF", margin: "0 0 12px" }}>{path.title + ": stage timing"}</h3><dl style={{ margin: 0 }}>{path.steps.map((step) => <div key={step.name} style={{ display: "flex", gap: 12, justifyContent: "space-between", padding: "6px 0" }}><dt style={{ color: "#D0DAE6" }}>{step.name}</dt><dd style={{ color: "#E2EAF2", margin: 0, whiteSpace: "nowrap" }}>{step.time}</dd></div>)}</dl></div>)}
            </div>
            <div role="region" aria-label="Full development comparison, scroll horizontally if needed" tabIndex={0} style={{ overflowX: "auto", padding: 4 }}>
              <table style={{ width: "100%", minWidth: 640, borderCollapse: "collapse", textAlign: "left", fontSize: 16 }}>
                <caption style={{ textAlign: "left", color: "#FFFFFF", fontSize: 18, fontWeight: 700, paddingBottom: 12 }}>Full comparison</caption>
                <thead><tr>{["Dimension", "Traditional development", "Bolt Build"].map((label) => <th key={label} scope="col" style={{ width: "33.33%", color: "#FFFFFF", borderBottom: "1px solid #B8C8DA", padding: "12px 12px 12px 0" }}>{label}</th>)}</tr></thead>
                <tbody>{boltBeforeAfter.map((row) => <tr key={row.dimension}><th scope="row" style={{ fontWeight: 600, padding: "14px 16px 14px 0", borderBottom: "1px solid rgba(184,200,218,0.16)", verticalAlign: "top" }}>{row.dimension}</th><td style={{ color: "#B8C8DA", padding: "14px 16px 14px 0", borderBottom: "1px solid rgba(184,200,218,0.16)", verticalAlign: "top" }}>{row.before}</td><td style={{ color: "#E2EAF2", padding: "14px 0", borderBottom: "1px solid rgba(184,200,218,0.16)", verticalAlign: "top" }}>{row.after}</td></tr>)}</tbody>
              </table>
            </div>
          </Card>
        </div>
      </section>

      <section id="proof" aria-labelledby="bolt-02-title" style={sectionStyle}>
        <SectionTitle icon="chart" num="02" label="Proof" title="Nine applications in under 6 months" sub="The harness and the first business domain launched together in April 2026, then Bolt expanded across business domains and infrastructure." color={BOLT_COLOR} />
        <Reveal><Card style={{ padding: "clamp(18px, 2.5vw, 26px) clamp(12px, 2vw, 20px)" }}><BoltProofTimeline /></Card></Reveal>
        <div style={{ height: 16 }} />
        <Reveal delay={0.05}><BoltSnapshot /></Reveal>
      </section>

      <section id="how" aria-labelledby="bolt-03-title" style={sectionStyle}>
        <SectionTitle icon="layers" num="03" label="How" title="Build. Review. Run on Bolt." sub="A business owner describes the app in plain English and Claude Code builds it. Every release passes AI, engineer and security review before production." color={BOLT_COLOR} />
        <Reveal><BoltHarness /></Reveal>
        <div style={{ height: 28 }} />
        <Reveal><BoltLiveBuild onShip={shipBuiltApp} /></Reveal>
        <div style={{ height: 20 }} />
        <div id="bolt-ship-demo" style={{ scrollMarginTop: 90 }}><Reveal><BoltShipDemo trigger={shipTrigger} /></Reveal></div>
        <div style={{ height: 20 }} />
        <Reveal delay={0.05}><BoltStackDiagram onNavigate={onNavigate} /></Reveal>
      </section>

      <section id="who" aria-labelledby="bolt-04-title" style={sectionStyle}>
        <SectionTitle icon="people" num="04" label="Who" title="Choose the ownership. Bolt runs the platform." sub="Four engagement models, from Bolt-owned products to partner-built apps. Select a model to see responsibilities." color={BOLT_COLOR} />
        <Reveal><BoltEngagementMatrix /></Reveal>
      </section>

      <section id="builders" aria-labelledby="bolt-05-title" style={sectionStyle}>
        <SectionTitle icon="cert" num="05" label="Builders" title="Four steps to Full Stack Builder certification" sub="From environment setup to operational readiness. Open each module to explore its skills." color={BOLT_COLOR} />
        <Reveal><BoltBuilders /></Reveal>
      </section>

      <section id="next" aria-labelledby="bolt-06-title" style={sectionStyle}>
        <SectionTitle icon="trend" num="06" label="What's next" title="From code generation to a full operating model" sub="The next advantage comes from extending intent beyond the application layer." color={BOLT_COLOR} />
        <Reveal><BoltNext /></Reveal>
      </section>

      <footer style={{ marginTop: 48, paddingTop: 28, borderTop: "1px solid rgba(184,200,218,0.25)", display: "flex", gap: 24, flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
        <p style={{ flex: "1 1 530px", fontSize: 18, color: "#D0DAE6", margin: 0, lineHeight: 1.6 }}><strong style={{ color: "#FFFFFF" }}>Domain experts build the tools.</strong>{" Engineers own the platform, guardrails and review gate."}</p>
        <BoltButton onClick={() => onNavigate("dataplatform")} style={{ color: BOLT_COLOR, borderColor: BOLT_COLOR }}><span>Explore Bolt Data</span><BoltIcon kind="arrow" /></BoltButton>
      </footer>
      {presenting && <BoltPresenter onExit={exitPresenter} onNavigate={(id) => { exitPresenter(); onNavigate(id); }} />}
    </main>
  );
}

// ============================================================
// MPTS ROADMAP DATA
// ============================================================

const ROADMAP_COLORS = {
  legacy: "#EF4444",
  intermediate: "#F59E0B",
  bolt: "#10B981",
  tool: "#8B5CF6",
};

const portfolioTiers = [
  {
    id: "legacy",
    title: "Legacy",
    subtitle: "Large codebases, monolith architecture",
    color: ROADMAP_COLORS.legacy,
    apps: [
      { name: "Lynx Mobile", desc: "Specialty drug inventory management", users: "360+ practices, 1,600 sites", age: "~20 years", migration: "180+ days", target: "bolt", complexity: "HIGH", icon: "\uD83D\uDCE6" },
      { name: "RetinaOS", desc: "Retina clinical workflow & inventory", users: "Retina practices", age: "Established", migration: "180+ days", target: "bolt", complexity: "MEDIUM", icon: "\uD83D\uDC41" },
      { name: "Glide Health", desc: "Revenue cycle intelligence with ML/AI", users: "Oncology & multispecialty", age: "Established", migration: "90\u2013180 days", target: "bolt", complexity: "MEDIUM", icon: "\uD83D\uDCCA" },
      { name: "Regimen Profiler", desc: "Treatment cost & reimbursement estimator", users: "Oncology practices", age: "Established", migration: "180+ days", target: "bolt", complexity: "MEDIUM", icon: "\uD83D\uDC8A" },
      { name: "Customer Center", desc: "Online drug ordering platform", users: "All specialty practices", age: "Established", migration: "180+ days", target: "bolt", complexity: "HIGH", icon: "\uD83D\uDED2" },
    ],
  },
  {
    id: "intermediate",
    title: "Intermediate",
    subtitle: "AI-powered, smaller codebases",
    color: ROADMAP_COLORS.intermediate,
    apps: [
      { name: "Titan", desc: "Payer policy intelligence", status: "Live", migration: "0\u201390 days", target: "bolt", complexity: "LOW", icon: "\uD83D\uDEE1" },
      { name: "Nova 2.0", desc: "Internal pricing intelligence engine", status: "Pilot", migration: "90\u2013180 days", target: "bolt", complexity: "MEDIUM", icon: "\uD83D\uDCB0" },
      { name: "X-Ray", desc: "Drug pricing transparency", status: "Pilot", migration: "90\u2013180 days", target: "bolt", complexity: "MEDIUM", icon: "\uD83D\uDD0D" },
      { name: PRACTICE_NAME, desc: "Dynamic QBR portal", status: "Pilot", migration: "0\u201390 days", target: "bolt", complexity: "LOW", icon: "\uD83D\uDCCB" },
    ],
  },
  {
    id: "bolt",
    title: "Bolt PaaS",
    subtitle: "Greenfield \u2014 builder-led on AWS",
    color: ROADMAP_COLORS.bolt,
    apps: [
      { name: "Meridian", desc: "Oncology expansion intelligence platform", status: "Migrating", migration: "In progress", target: "native", complexity: "\u2014", icon: "\uD83C\uDF0E" },
      { name: "Axiom", desc: "GPO rebate reconciliation \u2014 pharma manufacturer vs. McKesson", status: "Building", migration: "Native", target: "native", complexity: "\u2014", icon: "\uD83D\uDCB1" },
      { name: "New Projects", desc: "Built by certified builders using Claude Code", status: "Ready", migration: "Native", target: "native", complexity: "\u2014", icon: "\u26A1" },
    ],
  },
];

const migrationPaths = [
  {
    id: "int-to-bolt",
    title: "Intermediate \u2192 Bolt",
    subtitle: "Near-term migrations",
    color: ROADMAP_COLORS.intermediate,
    timeline: "0\u2013180 days",
    apps: "Titan, " + PRACTICE_NAME + " (first wave) \u2192 Nova, X-Ray (second wave)",
    description: "Smaller, modern codebases with minimal legacy dependencies. Git-based pull into Bolt with engineer + AI review gate. Titan and " + PRACTICE_NAME + " move first (lowest complexity), followed by Nova and X-Ray once the shared data layer is stable.",
    tools: ["Claude Code", "Bolt PaaS", "AI Review Agent"],
    steps: ["Provision Bolt environment", "Code review gate (AI + engineer)", "Migrate auth to Bolt shared auth", "DNS cutover, keep Vercel as rollback"],
  },
  {
    id: "legacy-incremental",
    title: "Legacy \u2192 Incremental Modernization",
    subtitle: "Understand, extract, migrate module by module",
    color: ROADMAP_COLORS.legacy,
    timeline: "90\u2013365+ days",
    apps: "Glide Health (first), then Regimen Profiler, RetinaOS",
    description: "Index the legacy codebase with Sourcegraph to give developers full cross-repo context. Extract microservices one module at a time using Claude Code with Sourcegraph context. Each extracted module deploys to Bolt independently. Lower risk, longer timeline, builds internal capability.",
    tools: ["Sourcegraph Cody", "Claude Code", "Bolt PaaS"],
    steps: ["Deploy Sourcegraph \u2014 index full codebase", "Map dependencies and business logic", "Identify extraction boundaries", "Extract modules \u2192 Bolt, one at a time", "Decommission legacy module when Bolt replacement is stable"],
  },
  {
    id: "legacy-rewrite",
    title: "Legacy \u2192 Autonomous Rewrite",
    subtitle: "Large-scale AI-driven modernization",
    color: "#EC4899",
    timeline: "180\u2013365+ days",
    apps: "Lynx Mobile, Customer Center",
    description: "For the largest, most complex monoliths where incremental extraction is too slow. Blitzy reverse-engineers the full codebase, builds a knowledge graph, and coordinates thousands of AI agents to autonomously generate the modernized codebase. Higher cost, faster timeline, requires significant validation infrastructure.",
    tools: ["Blitzy", "Sourcegraph Cody", "Claude Code", "Bolt PaaS"],
    steps: ["Sourcegraph indexes codebase for baseline understanding", "Blitzy reverse-engineers and builds knowledge graph", "Autonomous code generation (days\u2013weeks of inference)", "Human validation + test suite execution", "Staged migration to Bolt with rollback"],
  },
];

const aiToolsRoadmap = [
  { name: "GitHub Copilot", status: "Approved", color: "#B8C8DA", tiers: ["Legacy", "Intermediate", "Bolt"], desc: "File-level autocomplete. Currently the only approved AI coding tool. Provides value everywhere but insufficient for large codebase reasoning.", limitation: "Cannot see beyond the open file" },
  { name: "Claude Code", status: "Pending AI Council", color: "#8B5CF6", tiers: ["Intermediate", "Bolt", "Legacy"], desc: "Terminal-native AI coding agent. Project-level reasoning, agentic workflows, full-file generation. The primary build tool for Bolt and the key unlock for developer productivity across all tiers.", limitation: "Needs Sourcegraph for legacy codebase context" },
  { name: "Sourcegraph Cody", status: "Evaluate", color: "#3B82F6", tiers: ["Legacy"], desc: "Codebase-aware context retrieval across large, multi-repository architectures. Makes Claude Code effective against monoliths by providing cross-repo context for every prompt. $59/user/month.", limitation: "Context layer, not a build tool on its own" },
  { name: "Blitzy", status: "Evaluate", color: "#EC4899", tiers: ["Legacy"], desc: "Autonomous enterprise code generation. Reverse-engineers codebases (1M\u2013100M+ LOC), builds knowledge graphs, coordinates 3,000+ AI agents. For Lynx-scale modernization. $250K+ evaluation.", limitation: "High cost, requires validation infrastructure" },
];

const timelineBands = [
  {
    id: "now",
    label: "0\u201390 Days",
    title: "Foundation",
    color: ROADMAP_COLORS.bolt,
    actions: [
      "Secure AI Council approval for Claude Code / Codex",
      "Begin Bolt migration for Titan and " + PRACTICE_NAME + " (lowest complexity)",
      "Pilot Sourcegraph on Lynx codebase with 10\u201320 developers",
      "Complete Full Stack Builder certification program v1",
      "First new project built natively on Bolt",
    ],
  },
  {
    id: "next",
    label: "90\u2013180 Days",
    title: "Acceleration",
    color: ROADMAP_COLORS.intermediate,
    actions: [
      "Titan and " + PRACTICE_NAME + " running on Bolt",
      "Begin Nova and X-Ray Bolt migration assessment",
      "Glide Health modernization feasibility study (Sourcegraph)",
      "Expand Claude Code access to full engineering team",
      "Second wave of certified builders operational",
    ],
  },
  {
    id: "later",
    label: "180+ Days",
    title: "Transformation",
    color: ROADMAP_COLORS.legacy,
    actions: [
      "All intermediate apps running on Bolt",
      "Lynx modernization decision: incremental vs. autonomous rewrite",
      "Evaluate Blitzy POC on a contained Lynx module",
      "Assess RetinaOS, Regimen Profiler, Customer Center for Bolt",
      "New projects built exclusively on Bolt by certified builders",
    ],
  },
];

// ============================================================
// MPTS ROADMAP PAGE
// ============================================================

// (MptsRoadmapPage moved to the modern Roadmap / AI Literacy pages)

// ============================================================
// VALUE DATA
// ============================================================

const valueProjects = [
  { name: "Nova 2.0", color: "#10B981", desc: "Internal pricing intelligence engine replacing Excel-based pricing models. Automates buy/sell economics across WAC, contract price, VCD, FFS, GPO admin fees, and OIDs with AI deal recommendations.", customerValue: "$2.3M", sdlcValue: "$1.5M", customerRaw: 2300000, sdlcRaw: 1500000, status: "Pilot" },
  { name: "X-Ray", color: "#3B82F6", desc: "Customer-facing drug pricing transparency. Delivers the complete cost walk from WAC through discounts and rebates to net price, with per-drug net cost recovery visibility for practices and field reps.", customerValue: "$1.3M", sdlcValue: "$1.0M", customerRaw: 1300000, sdlcRaw: 1000000, status: "Pilot" },
  { name: "Titan", color: "#F59E0B", desc: "Payer policy intelligence. Automated 24/7 surveillance of formularies, step therapy requirements, and preferred drug lists across oncology drugs and biosimilars.", customerValue: "$1.25M", sdlcValue: "$1.5M", customerRaw: 1250000, sdlcRaw: 1500000, status: "Live" },
  { name: PRACTICE_NAME, color: "#EF4444", desc: "Dynamic QBR portal replacing static PowerPoint decks. Pulls data from 6+ sources into a unified schema with natural language query engine for reps and customers.", customerValue: "$1.2M", sdlcValue: "$2.2M", customerRaw: 1200000, sdlcRaw: 2200000, status: "Pilot" },
  { name: "Meridian", color: "#8B5CF6", desc: "Oncology expansion intelligence platform. Scores ~2,500 ZIP codes across 6 states to identify optimal clinic expansion opportunities with AI-generated market reports.", customerValue: "$1M", sdlcValue: "$750K", customerRaw: 1000000, sdlcRaw: 750000, status: "Live" },
  { name: "Axiom", color: "#06B6D4", desc: "GPO rebate reconciliation engine. Compares quarterly GPO rebate data from pharma manufacturers against McKesson rebate records to identify discrepancies and accelerate dispute resolution.", customerValue: "$750K", sdlcValue: "$1.0M", customerRaw: 750000, sdlcRaw: 1000000, status: "Building" },
];

// ============================================================
// VALUE PAGE
// ============================================================

// (ValuePage moved to the modern Roadmap / AI Literacy pages)

// ============================================================
// DATA PLATFORM PAGE (placeholder until content arrives)
// ============================================================

// ============================================================
// DATA PLATFORM PAGE (Provider Solutions Data Platform)
// ============================================================

const DP_COLOR = "#34D399";

const dpSections = [
  { id: "dp-why", label: "Why" },
  { id: "dp-domains", label: "Domains" },
  { id: "dp-reuse", label: "Reuse" },
  { id: "dp-trust", label: "Trust" },
  { id: "dp-intent", label: "Intent" },
  { id: "dp-flywheel", label: "Flywheel" },
];

const dpRelay = ["Business requirement", "Application teams", "Data engineering teams", "Infrastructure teams", "Security reviews", "Governance reviews", "Compliance reviews", "Analytics development", "Deployment", "Business outcome"];
const dpIntentOutputs = ["Applications", "Data products", "Infrastructure", "AI & analytics", "Security controls", "Governance controls", "Compliance controls", "Operational services"];

// Generic drag-to-compare split (same interaction as the Bolt page)
function SplitCompareShell({ left, right, accent, label }: { left: React.ReactNode; right: React.ReactNode; accent: string; label: string }) {
  const [pos, setPos] = useState(50);
  const [anim, setAnim] = useState(false);
  const [focused, setFocused] = useState(false);
  const touched = useRef(false);
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.4);
  useEffect(() => {
    if (!inView || prefersReducedMotion()) return;
    setAnim(true);
    const steps: [number, number][] = [[350, 68], [1150, 34], [1950, 50], [2700, -1]];
    const ids = steps.map(([ms, v]) => window.setTimeout(() => { if (v < 0) setAnim(false); else if (!touched.current) setPos(v); }, ms));
    return () => ids.forEach((id) => window.clearTimeout(id));
  }, [inView]);
  const ease = "cubic-bezier(.4,0,.2,1)";
  const wrap = (node: React.ReactNode) => <div className="bolt-split-inner" style={{ width: "100%", minWidth: 340, flexShrink: 0, boxSizing: "border-box", padding: "clamp(18px, 2.5vw, 28px)" }}>{node}</div>;
  return (
    <div ref={ref}>
      <div className="bolt-split" style={{ position: "relative", display: "flex", borderRadius: 16, overflow: "hidden", border: "1px solid rgba(184,200,218,0.2)", outline: focused ? "3px solid #FFFFFF" : "none", outlineOffset: 3 }}>
        <div className="bolt-split-pane bolt-anim" style={{ width: `${pos}%`, overflow: "hidden", display: "flex", background: "linear-gradient(160deg, rgba(184,200,218,0.10), rgba(16,34,66,0.55))", transition: anim ? `width 0.7s ${ease}` : "none" }}>{wrap(left)}</div>
        <div className="bolt-split-pane bolt-anim" style={{ width: `${100 - pos}%`, overflow: "hidden", display: "flex", justifyContent: "flex-end", background: `linear-gradient(160deg, ${accent}0F, ${accent}29)`, transition: anim ? `width 0.7s ${ease}` : "none" }}>{wrap(right)}</div>
        <div className="bolt-split-handle bolt-anim" aria-hidden="true" style={{ position: "absolute", top: 0, bottom: 0, left: `${pos}%`, width: 0, pointerEvents: "none", transition: anim ? `left 0.7s ${ease}` : "none" }}>
          <span style={{ position: "absolute", top: 0, bottom: 0, left: -1, width: 2, background: `linear-gradient(transparent, ${accent}, transparent)` }} />
          <span style={{ position: "absolute", top: "50%", left: -23, width: 46, height: 46, marginTop: -23, boxSizing: "border-box", borderRadius: "50%", background: "#0B1A33", border: `2px solid ${accent}`, boxShadow: `0 0 20px ${accent}88`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="24" height="24" viewBox="0 0 24 24"><path d="m9 7-5 5 5 5m6-10 5 5-5 5" fill="none" stroke={accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
        </div>
        <input
          type="range" className="bolt-range bolt-split-input" min={18} max={82} step={1} value={pos}
          onChange={(ev) => { touched.current = true; setAnim(false); setPos(Number(ev.target.value)); }}
          onFocus={(ev) => setFocused(ev.currentTarget.matches(":focus-visible"))} onBlur={() => setFocused(false)}
          aria-label={label} aria-valuetext={`${pos}% today, ${100 - pos}% new model`}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", margin: 0, opacity: 0, cursor: "ew-resize" }}
        />
      </div>
      <p className="bolt-split-hint" style={{ margin: "10px 0 0", textAlign: "center", fontSize: 14, color: "#7F93AE" }}>{"Drag the divider to compare"}</p>
    </div>
  );
}

function DpRelayCompare() {
  const eyebrowStyle = (color: string): React.CSSProperties => ({ fontFamily: MONO, fontSize: 13, fontWeight: 600, letterSpacing: 1.2, textTransform: "uppercase", color, margin: "0 0 6px" });
  const left = (
    <div>
      <p style={eyebrowStyle("#B8C8DA")}>{"Today"}</p>
      <h3 style={{ fontSize: 19, color: "#FFFFFF", margin: "0 0 4px" }}>A relay across separate teams</h3>
      <p style={{ fontSize: 14, color: "#B8C8DA", margin: "0 0 14px" }}>{"Each capability crosses every team, platform and review in turn."}</p>
      <ol aria-label="Traditional delivery chain" style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {dpRelay.map((step, i) => {
          const ends = i === 0 || i === dpRelay.length - 1;
          return (
            <li key={step}>
              {i > 0 && <div aria-hidden="true" style={{ width: 2, height: 10, marginLeft: 12, background: "repeating-linear-gradient(#F59E0B 0 3px, transparent 3px 6px)" }} />}
              <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "5px 10px", borderRadius: 7, background: ends ? "rgba(184,200,218,0.12)" : "rgba(184,200,218,0.05)", border: "1px solid rgba(184,200,218,0.16)" }}>
                <span aria-hidden="true" style={{ fontFamily: MONO, fontSize: 12, color: "#7F93AE", minWidth: 16 }}>{i + 1}</span>
                <span style={{ fontSize: 15, fontWeight: ends ? 700 : 500, color: ends ? "#FFFFFF" : "#D0DAE6" }}>{step}</span>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
  const right = (
    <div>
      <p style={eyebrowStyle(DP_COLOR)}>{"With Bolt Build + Bolt Data"}</p>
      <h3 style={{ fontSize: 19, color: "#FFFFFF", margin: "0 0 4px" }}>One intent layer</h3>
      <p style={{ fontSize: 14, color: "#B8C8DA", margin: "0 0 14px" }}>{"Business intent is translated into everything the outcome needs, together."}</p>
      <div style={{ padding: "10px 14px", borderRadius: 9, background: "#071226", border: "1px solid rgba(184,200,218,0.25)", fontSize: 15, fontWeight: 700, color: "#FFFFFF", display: "flex", alignItems: "center", gap: 10 }}><BoltGlyphIcon kind="target" size={18} color={DP_COLOR} />Business intent</div>
      <div aria-hidden="true" style={{ width: 2, height: 14, marginLeft: 22, background: DP_COLOR }} />
      <div style={{ padding: "10px 14px", borderRadius: 9, background: "rgba(45,212,191,0.14)", border: `1px solid ${BOLT_COLOR}`, fontSize: 15, fontWeight: 700, color: "#FFFFFF", display: "flex", alignItems: "center", gap: 10 }}><BoltGlyphIcon kind="bolt" size={18} />Bolt intent layer</div>
      <div aria-hidden="true" style={{ width: 2, height: 14, marginLeft: 22, background: DP_COLOR }} />
      <ul aria-label="Delivered together" style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 6 }}>
        {dpIntentOutputs.map((o) => <li key={o} style={{ padding: "6px 10px", borderRadius: 7, background: "rgba(52,211,153,0.08)", border: "1px solid rgba(52,211,153,0.3)", fontSize: 14, fontWeight: 600, color: "#E2EAF2" }}>{o}</li>)}
      </ul>
      <div aria-hidden="true" style={{ width: 2, height: 14, marginLeft: 22, background: DP_COLOR }} />
      <div style={{ padding: "10px 14px", borderRadius: 9, background: "linear-gradient(160deg, rgba(245,158,11,0.28), rgba(245,158,11,0.12))", border: "1px solid rgba(245,158,11,0.6)", fontSize: 15, fontWeight: 700, color: "#FFFFFF", display: "flex", alignItems: "center", gap: 10 }}><BoltGlyphIcon kind="box" size={18} color="#FBBF24" />Business outcome</div>
    </div>
  );
  return <SplitCompareShell left={left} right={right} accent={DP_COLOR} label="Divider between today's delivery relay and the intent-driven model" />;
}

// Hub and spoke: the eight governed domains around one foundation
function DpDomainHub({ big = false, hideDetail = false, stage = false }: { big?: boolean; hideDetail?: boolean; stage?: boolean }) {
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.3);
  const [active, setActive] = useState<number>(0);
  const n = dataLayer.length;
  const H = big ? 500 : 540;
  const pos = dataLayer.map((_, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    return { x: 50 + Math.cos(a) * 38, y: 50 + Math.sin(a) * 40 };
  });
  const sel = dataLayer[active];
  return (
    <div ref={ref}>
      <div className="dp-hub" style={{ position: "relative", height: H }}>
        <svg aria-hidden="true" viewBox={`0 0 1000 ${H}`} preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
          {pos.map((p, i) => (
            <g key={i}>
              <line x1={500} y1={H / 2} x2={p.x * 10} y2={(p.y * H) / 100} stroke={dataLayer[i].color} strokeOpacity={i === active ? 0.9 : 0.3} strokeWidth={i === active ? 2.5 : 1.5} vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray="1" className="bolt-anim" style={{ strokeDashoffset: inView ? 0 : 1, transition: `stroke-dashoffset 0.9s ease ${0.2 + i * 0.1}s, stroke-opacity 0.3s ease` }} />
              {inView && <line x1={p.x * 10} y1={(p.y * H) / 100} x2={500} y2={H / 2} stroke={dataLayer[i].color} strokeWidth={3} vectorEffect="non-scaling-stroke" strokeDasharray="3 14" strokeLinecap="round" className="bolt-anim" style={{ animation: `dpDash 1.6s linear ${1.2 + i * 0.15}s infinite`, opacity: i === active ? 1 : 0.55 }} />}
            </g>
          ))}
        </svg>
        <div className="bolt-anim" style={{ position: "absolute", left: "50%", top: "50%", width: big ? 190 : 210, height: big ? 190 : 210, marginLeft: big ? -95 : -105, marginTop: big ? -95 : -105, borderRadius: "50%", background: "radial-gradient(circle, #124236, #071226 72%)", border: `2px solid ${DP_COLOR}`, boxShadow: `0 0 40px ${DP_COLOR}44`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: 20, boxSizing: "border-box", ...(inView ? { animation: "boltPop 0.6s ease-out both" } : { opacity: 0 }) }}>
          <BoltGlyphIcon kind="db" size={30} color={DP_COLOR} />
          <span style={{ fontSize: stage ? 24 : 17, fontWeight: 700, color: "#FFFFFF", marginTop: 8, lineHeight: 1.2 }}>Governed data foundation</span>
          {!stage && <span style={{ fontSize: 13, color: "#B8C8DA", marginTop: 4 }}>{"Shared by every app"}</span>}
        </div>
        {dataLayer.map((d, i) => (
          <div key={d.id} style={{ position: "absolute", left: `${pos[i].x}%`, top: `${pos[i].y}%`, transform: "translate(-50%, -50%)" }}>
          <button type="button" onClick={() => setActive(i)} aria-pressed={i === active} className="bolt-anim" style={{ display: stage ? "flex" : "block", alignItems: "center", minHeight: stage ? 78 : undefined, width: stage ? 236 : big ? 196 : 206, padding: stage ? "12px 16px" : "10px 12px", borderRadius: 10, cursor: "pointer", fontFamily: "inherit", textAlign: "left", background: i === active ? `linear-gradient(${d.color}33, ${d.color}33), #0E2140` : "#0E2140", border: `1.5px solid ${i === active ? d.color : d.color + "66"}`, boxShadow: i === active ? `0 0 20px ${d.color}55` : "none", transition: "background 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease", ...(inView ? { animation: `boltPop 0.45s ease-out ${0.3 + i * 0.1}s both` } : { opacity: 0 }) }}>
            <span style={{ display: "block", fontSize: stage ? 21 : 15, fontWeight: 700, color: "#FFFFFF", lineHeight: 1.22 }}>{d.title}</span>
            {!stage && <span style={{ display: "block", fontSize: 12.5, color: d.color, marginTop: 3, fontWeight: 600 }}>{d.items.length + " data sets"}</span>}
          </button>
          </div>
        ))}
      </div>
      <ul className="dp-hub-grid" style={{ listStyle: "none", margin: 0, padding: 0, display: "none", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8 }}>
        {dataLayer.map((d, i) => (
          <li key={d.id}><button type="button" onClick={() => setActive(i)} aria-pressed={i === active} style={{ width: "100%", textAlign: "left", fontFamily: "inherit", padding: "10px 12px", borderRadius: 10, cursor: "pointer", background: i === active ? `${d.color}2A` : "#0E2140", border: `1.5px solid ${i === active ? d.color : d.color + "66"}`, color: "#FFFFFF", fontSize: 14, fontWeight: 700 }}>{d.title}</button></li>
        ))}
      </ul>
      {!hideDetail && <div aria-live="polite" key={sel.id} className="bolt-anim" style={{ marginTop: 14, borderRadius: 12, padding: "18px 22px", background: `${sel.color}12`, border: `1px solid ${sel.color}44`, animation: "boltIn 0.35s ease-out both" }}>
        <p style={{ margin: "0 0 12px", fontFamily: MONO, fontSize: 13, fontWeight: 600, letterSpacing: 1.2, textTransform: "uppercase", color: sel.color }}>{sel.title}</p>
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexWrap: "wrap", gap: 8 }}>
          {sel.items.map((it, k) => <li key={it} className="bolt-anim" style={{ fontSize: 15, color: "#E2EAF2", padding: "6px 12px", borderRadius: 999, background: "rgba(16,34,66,0.7)", border: `1px solid ${sel.color}55`, animation: `boltPop 0.35s ease-out ${k * 0.05}s both` }}>{it}</li>)}
        </ul>
      </div>}
    </div>
  );
}

// Build once, reuse everywhere: domains feed reusable data products that power many capabilities
const dpCapabilities = ["Revenue Intelligence", "Practice Performance Optimization", "Provider Network Analytics", "Retention & Engagement Solutions", "Care Coordination Insights", "Referral Intelligence", "Capacity Planning", "Predictive AI Solutions", "Operational Command Centers", "Executive Performance Dashboards"];
const dpConsumers = ["Applications", "Workflows", "Analytics", "Reporting", "AI models", "Operational decisions", "Customer experiences"];

function DpReuse() {
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.25);
  const ROW = 44, GAP = 8;
  const leftN = dataLayer.length, rightN = dpCapabilities.length;
  const Hh = Math.max(leftN, rightN) * (ROW + GAP) - GAP;
  const offL = (Hh - (leftN * (ROW + GAP) - GAP)) / 2;
  const offR = (Hh - (rightN * (ROW + GAP) - GAP)) / 2;
  const yL = (i: number) => offL + i * (ROW + GAP) + ROW / 2;
  const yR = (i: number) => offR + i * (ROW + GAP) + ROW / 2;
  const mid = Hh / 2;
  const gutter = (side: "l" | "r") => (
    <svg aria-hidden="true" className="dp-reuse-gutter" width="100%" height={Hh} viewBox={`0 0 100 ${Hh}`} preserveAspectRatio="none" style={{ display: "block", overflow: "visible" }}>
      {(side === "l" ? dataLayer.map((_, i) => yL(i)) : dpCapabilities.map((_, i) => yR(i))).map((y, i) => {
        const d = side === "l" ? `M 0 ${y} C 50 ${y}, 50 ${mid}, 100 ${mid}` : `M 0 ${mid} C 50 ${mid}, 50 ${y}, 100 ${y}`;
        const color = side === "l" ? dataLayer[i].color : DP_COLOR;
        const delay = side === "l" ? 0.2 + i * 0.06 : 1.0 + i * 0.06;
        return (
          <g key={i}>
            <path d={d} fill="none" stroke={color} strokeOpacity={0.4} strokeWidth={1.5} vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray="1" className="bolt-anim" style={{ strokeDashoffset: inView ? 0 : 1, transition: `stroke-dashoffset 0.8s ease ${delay}s` }} />
            {inView && <path d={d} fill="none" stroke={color} strokeWidth={2.5} vectorEffect="non-scaling-stroke" strokeDasharray="2 18" strokeLinecap="round" className="bolt-anim" style={{ animation: `dpDashRev 1.8s linear ${delay + 0.8}s infinite` }} />}
          </g>
        );
      })}
    </svg>
  );
  const chip = (text: string, color: string, delay: number, key: string) => (
    <li key={key} className="bolt-anim" style={{ height: ROW, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 10, padding: "0 12px", borderRadius: 9, background: "#0E2140", border: `1px solid ${color}66`, fontSize: 14, fontWeight: 600, color: "#E2EAF2", lineHeight: 1.2, ...(inView ? { animation: `boltIn 0.4s ease-out ${delay}s both` } : { opacity: 0 }) }}>
      <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: "50%", background: color, flexShrink: 0 }} />{text}
    </li>
  );
  return (
    <div ref={ref}>
      <div className="dp-reuse" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(40px, 0.45fr) minmax(200px, 0.9fr) minmax(40px, 0.45fr) minmax(0, 1.15fr)", alignItems: "start" }}>
        <div>
          <p style={{ margin: "0 0 10px", fontFamily: MONO, fontSize: 12.5, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: "#B8C8DA" }}>{"Governed domains"}</p>
          <ul style={{ listStyle: "none", margin: 0, padding: `${offL}px 0`, display: "grid", gap: GAP }}>{dataLayer.map((d, i) => chip(d.title, d.color, 0.1 + i * 0.05, d.id))}</ul>
        </div>
        <div className="dp-reuse-gutter-wrap" style={{ paddingTop: 30 }}>{gutter("l")}</div>
        <div style={{ paddingTop: 30, height: Hh + 30, boxSizing: "border-box", display: "flex", alignItems: "center" }}>
          <div className="bolt-anim" style={{ width: "100%", borderRadius: 14, padding: "20px 18px", textAlign: "center", background: "radial-gradient(circle at 50% 30%, rgba(52,211,153,0.25), #071226 75%)", border: `2px solid ${DP_COLOR}`, boxShadow: `0 0 36px ${DP_COLOR}33`, ...(inView ? { animation: "boltPop 0.6s ease-out 0.7s both" } : { opacity: 0 }) }}>
            <BoltGlyphIcon kind="layers" size={30} color={DP_COLOR} />
            <p style={{ margin: "8px 0 4px", fontSize: 18, fontWeight: 700, color: "#FFFFFF", lineHeight: 1.25 }}>Reusable data products</p>
            <p style={{ margin: "0 0 12px", fontSize: 13.5, color: "#B8C8DA", lineHeight: 1.45 }}>{"Built once, governed once, used by many"}</p>
            <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexWrap: "wrap", gap: 5, justifyContent: "center" }}>
              {dpConsumers.map((c) => <li key={c} style={{ fontSize: 12, color: "#D0DAE6", padding: "3px 8px", borderRadius: 999, border: "1px solid rgba(52,211,153,0.35)" }}>{c}</li>)}
            </ul>
          </div>
        </div>
        <div className="dp-reuse-gutter-wrap" style={{ paddingTop: 30 }}>{gutter("r")}</div>
        <div>
          <p style={{ margin: "0 0 10px", fontFamily: MONO, fontSize: 12.5, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: "#B8C8DA" }}>{"Business capabilities"}</p>
          <ul style={{ listStyle: "none", margin: 0, padding: `${offR}px 0`, display: "grid", gap: GAP }}>{dpCapabilities.map((c, i) => chip(c, DP_COLOR, 1.2 + i * 0.06, c))}</ul>
        </div>
      </div>
    </div>
  );
}

// Governance, compliance and legal by design
const dpControls: { title: string; icon: BoltGlyph; color: string; items: string[] }[] = [
  { title: "Security", icon: "shield", color: "#60A5FA", items: ["Authentication and authorization", "Role-based access controls", "Least-privilege access", "Audit logging and monitoring"] },
  { title: "Compliance", icon: "check", color: DP_COLOR, items: ["HIPAA controls", "PHI protection", "Data retention policies", "Regulatory requirements"] },
  { title: "Legal", icon: "briefcase", color: "#FBBF24", items: ["Data-sharing restrictions", "Consent management", "Contractual obligations", "Approved usage controls"] },
  { title: "Governance", icon: "eye", color: "#A78BFA", items: ["Data lineage", "Data quality monitoring", "Metadata management", "Data cataloging", "Stewardship workflows", "Ownership and accountability"] },
];

function DpTrust() {
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.25);
  return (
    <div ref={ref}>
      <div className="bolt-anim" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, flexWrap: "wrap", marginBottom: 14, ...(inView ? { animation: "boltIn 0.45s ease-out both" } : { opacity: 0 }) }}>
        {["Data products", "AI solutions", "Applications"].map((t) => (
          <span key={t} style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "8px 14px", borderRadius: 999, background: "#071226", border: `1px solid ${DP_COLOR}77`, fontSize: 15, fontWeight: 700, color: "#FFFFFF" }}><BoltGlyphIcon kind={t === "Applications" ? "app" : t === "AI solutions" ? "bolt" : "db"} size={16} color={DP_COLOR} />{t}</span>
        ))}
        <span style={{ fontSize: 15, color: "#B8C8DA" }}>{"automatically inherit"}</span>
      </div>
      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 230px), 1fr))", gap: 12 }}>
        {dpControls.map((g, gi) => (
          <li key={g.title} className="bolt-anim" style={{ borderRadius: 14, padding: "18px 18px 16px", background: `linear-gradient(170deg, ${g.color}18, rgba(16,34,66,0.7) 60%)`, border: `1px solid ${g.color}55`, borderTop: `3px solid ${g.color}`, ...(inView ? { animation: `boltRise 0.6s cubic-bezier(.2,.7,.2,1) ${0.2 + gi * 0.15}s both` } : { opacity: 0 }) }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <span aria-hidden="true" style={{ display: "inline-flex", width: 36, height: 36, borderRadius: "50%", alignItems: "center", justifyContent: "center", background: `${g.color}22` }}><BoltGlyphIcon kind={g.icon} size={19} color={g.color} /></span>
              <h3 style={{ margin: 0, fontSize: 18, color: "#FFFFFF" }}>{g.title}</h3>
            </div>
            <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 8 }}>
              {g.items.map((it, k) => (
                <li key={it} className="bolt-anim" style={{ display: "flex", alignItems: "flex-start", gap: 8, fontSize: 14.5, color: "#D0DAE6", lineHeight: 1.35, ...(inView ? { animation: `boltIn 0.35s ease-out ${0.7 + gi * 0.15 + k * 0.12}s both` } : { opacity: 0 }) }}>
                  <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" style={{ flexShrink: 0, marginTop: 2 }}><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke={g.color} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /></svg>{it}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <p className="bolt-anim" style={{ margin: "14px 0 0", fontSize: 16, color: DP_COLOR, fontWeight: 700, textAlign: "center", ...(inView ? { animation: "boltIn 0.5s ease-out 2.2s both" } : { opacity: 0 }) }}>{"Innovation scales without increasing enterprise risk."}</p>
    </div>
  );
}

// One request, apps and data: the intent layer orchestrates both
const DP_PROMPT = "Create a provider revenue optimization solution that identifies reimbursement leakage, predicts denials, surfaces provider performance trends, and alerts practice administrators.";
const dpAppOutputs = ["User experiences", "APIs", "Business services", "Workflows", "Operational databases"];
const dpDataOutputs = ["Data models", "Pipelines", "Data products", "AI-ready datasets", "Governance policies", "Security controls", "Analytics assets"];
const DP_CHAR = 16;
const DP_TYPE_END = DP_PROMPT.length * DP_CHAR;
const DP_STEP = 260;
const dpOutAt = (i: number) => DP_TYPE_END + 900 + i * DP_STEP;
const DP_DONE = dpOutAt(Math.max(dpAppOutputs.length, dpDataOutputs.length)) + 400;
const DP_END = DP_DONE + 1500;

function DpIntentDemo({ autoStart = false, big = false, labels, stage = false }: { autoStart?: boolean; big?: boolean; labels?: { layer?: string; app?: string; data?: string; heading?: string }; stage?: boolean }) {
  const [e, setE] = useState(0);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (!autoStart) return;
    const id = window.setTimeout(() => setRun((r) => r + 1), 600);
    return () => window.clearTimeout(id);
  }, [autoStart]);
  useEffect(() => {
    if (!run) return;
    if (prefersReducedMotion()) { setE(DP_END); return; }
    setE(0);
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => { const v = now - start; setE(v); if (v < DP_END) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run]);
  const started = run > 0;
  const typing = started && e < DP_TYPE_END;
  const typed = DP_PROMPT.slice(0, Math.min(DP_PROMPT.length, Math.floor(e / DP_CHAR)));
  const layerOn = started && e >= DP_TYPE_END + 300;
  const done = started && e >= DP_DONE;
  const fs = big ? 1.1 : 1;
  const lane = (title: string, sub: string, items: string[], color: string, icon: BoltGlyph) => (
    <div style={{ borderRadius: 14, padding: "16px 18px", background: "rgba(16,34,66,0.6)", border: `1px solid ${color}55` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}><BoltGlyphIcon kind={icon} size={20} color={color} /><h4 style={{ margin: 0, fontSize: 17 * fs, color: "#FFFFFF" }}>{title}</h4></div>
      <p style={{ margin: "0 0 12px", fontSize: 13.5, color: "#B8C8DA" }}>{sub}</p>
      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexWrap: "wrap", gap: 7 }}>
        {items.map((it, i) => {
          const on = started && e >= dpOutAt(i);
          return (
            <li key={it} className="bolt-anim" style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 11px", borderRadius: 999, fontSize: 14 * fs, fontWeight: 600, color: on ? "#FFFFFF" : "#7F93AE", background: on ? `${color}26` : "rgba(184,200,218,0.05)", border: `1px solid ${on ? color : "rgba(184,200,218,0.18)"}`, boxShadow: on ? `0 0 12px ${color}44` : "none", transition: "all 0.35s ease" }}>
              {on && <svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>}{it}
            </li>
          );
        })}
      </ul>
    </div>
  );
  return (
    <Card style={{ padding: big ? "24px 28px" : "clamp(16px, 2.5vw, 24px)" }}>
      <div style={{ display: "flex", gap: 16, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <h3 style={{ margin: 0, fontSize: 20 * fs, color: "#FFFFFF" }}>{labels?.heading ?? "One request, apps and data"}</h3>
          {!stage && <span style={{ fontSize: 13, fontWeight: 600, letterSpacing: 0.8, textTransform: "uppercase", color: "#93C5FD", border: "1px solid rgba(147,197,253,0.4)", borderRadius: 5, padding: "2px 8px" }}>{"Illustrative · sped up"}</span>}
        </div>
        <div style={{ minHeight: 44, display: "flex", alignItems: "center" }}>
          {!stage && (!started || done) && <BoltButton data-demo-control onClick={() => setRun((r) => r + 1)} style={started ? { background: "transparent" } : { background: DP_COLOR, color: "#0B1A33", borderColor: DP_COLOR }}><span>{started ? "Replay" : "Run the request"}</span>{!started && <BoltIcon kind="arrow" />}</BoltButton>}
        </div>
      </div>
      <div style={{ background: "#050D1C", border: "1px solid rgba(184,200,218,0.18)", borderRadius: 12, padding: "14px 18px", fontFamily: MONO, fontSize: 14 * fs, lineHeight: 1.65, color: "#FFFFFF", minHeight: 74 }}>
        <span style={{ color: DP_COLOR, fontWeight: 700 }}>{"> "}</span>
        {started ? typed : <span style={{ color: "#7F93AE" }}>{"Press Run the request to see one business request become an app and its data, together."}</span>}
        {typing && <span className="bolt-anim" style={{ display: "inline-block", width: 8, height: "1.05em", verticalAlign: "text-bottom", background: DP_COLOR, marginLeft: 2, animation: "boltBlink 1s steps(1) infinite" }} />}
      </div>
      <div style={{ display: "flex", justifyContent: "center", margin: "12px 0" }}>
        <span className="bolt-anim" style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "10px 18px", borderRadius: 999, fontSize: 16 * fs, fontWeight: 700, color: "#FFFFFF", background: layerOn ? "rgba(45,212,191,0.18)" : "rgba(184,200,218,0.05)", border: `1.5px solid ${layerOn ? BOLT_COLOR : "rgba(184,200,218,0.25)"}`, boxShadow: layerOn ? `0 0 26px ${BOLT_COLOR}55` : "none", transition: "all 0.4s ease", animation: layerOn && !done ? "boltPulse 1.2s ease-in-out infinite" : undefined }}>
          <BoltGlyphIcon kind="bolt" size={18} color={layerOn ? BOLT_COLOR : "#7F93AE"} />{labels?.layer ?? "Bolt intent layer"}
        </span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))", gap: 12 }}>
        {lane("Application layer", labels?.app ?? "Bolt translates intent into", dpAppOutputs, BOLT_COLOR, "app")}
        {lane("Data layer", labels?.data ?? "Bolt Data translates intent into", dpDataOutputs, DP_COLOR, "db")}
      </div>
      <p aria-live="polite" style={{ margin: "14px 0 0", fontSize: 15 * fs, fontWeight: done ? 700 : 400, color: done ? DP_COLOR : "#D0DAE6" }}>
        {done ? "One request. The app and its governed data arrive together, with controls already applied." : started ? "Orchestrating application and data capabilities" : "Business experts describe the outcome, not the implementation."}
      </p>
    </Card>
  );
}

// The flywheel: every new capability compounds the platform
const dpFlywheel = [
  { label: "New applications", sub: "Every new application enriches the data platform" },
  { label: "Richer data domains", sub: "Every new data domain strengthens the application platform" },
  { label: "Reusable capabilities", sub: "Every new capability becomes a reusable enterprise asset" },
];
const dpBenefits = ["Faster time-to-market", "Lower development and operating cost", "Reuse across solutions and business units", "Faster AI and advanced analytics adoption", "Consistent governance, compliance and legal", "Connected enterprise insights", "Greater business agility", "Enhanced customer value", "Sustainable differentiation"];

function DpFlywheel() {
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.3);
  const [motionOk, setMotionOk] = useState(false);
  useEffect(() => { setMotionOk(!prefersReducedMotion()); }, []);
  const R = 120, C = 160;
  const nodes = dpFlywheel.map((_, i) => { const a = (i / 3) * Math.PI * 2 - Math.PI / 2; return { x: C + Math.cos(a) * R, y: C + Math.sin(a) * R }; });
  const circle = `M ${C} ${C - R} A ${R} ${R} 0 1 1 ${C - 0.01} ${C - R}`;
  return (
    <div ref={ref} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 420px), 1fr))", gap: 28, alignItems: "center" }}>
      <div style={{ position: "relative", maxWidth: 460, width: "100%", margin: "0 auto" }}>
        <svg viewBox="-130 -40 580 390" style={{ width: "100%", height: "auto", display: "block", overflow: "visible" }} role="img" aria-label="Flywheel: new applications enrich data domains, which create reusable capabilities, which speed up new applications">
          <circle cx={C} cy={C} r={R} fill="none" stroke="rgba(184,200,218,0.15)" strokeWidth={10} />
          <circle cx={C} cy={C} r={R} fill="none" stroke={DP_COLOR} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray="0.28 0.053" className="bolt-anim" style={{ transformOrigin: `${C}px ${C}px`, animation: inView ? "dpSpin 9s linear infinite" : undefined, opacity: inView ? 0.85 : 0, transition: "opacity 0.6s ease" }} />
          {motionOk && inView && (
            <circle r={7} fill="#FFFFFF" style={{ filter: `drop-shadow(0 0 8px ${DP_COLOR})` }}>
              <animateMotion dur="4.5s" repeatCount="indefinite" path={circle} />
            </circle>
          )}
          <text x={C} y={C - 6} textAnchor="middle" fontSize={21} fontWeight={700} fill="#FFFFFF" fontFamily="DM Sans, sans-serif">{"Compounding"}</text>
          <text x={C} y={C + 20} textAnchor="middle" fontSize={21} fontWeight={700} fill={DP_COLOR} fontFamily="DM Sans, sans-serif">{"value"}</text>
          {nodes.map((p, i) => (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r={14} fill="#0B1A33" stroke={DP_COLOR} strokeWidth={3} />
              <text x={i === 0 ? p.x : i === 1 ? p.x - 6 : p.x + 6} y={i === 0 ? p.y - 26 : p.y + 42} textAnchor={i === 0 ? "middle" : i === 1 ? "start" : "end"} fontSize={20} fontWeight={700} fill="#FFFFFF" fontFamily="DM Sans, sans-serif">{dpFlywheel[i].label}</text>
            </g>
          ))}
        </svg>
      </div>
      <div>
        <ul style={{ listStyle: "none", margin: "0 0 18px", padding: 0, display: "grid", gap: 10 }}>
          {dpFlywheel.map((f, i) => (
            <li key={f.label} className="bolt-anim" style={{ display: "flex", gap: 12, alignItems: "flex-start", fontSize: 17, color: "#FFFFFF", fontWeight: 600, lineHeight: 1.4, ...(inView ? { animation: `boltIn 0.45s ease-out ${0.3 + i * 0.25}s both` } : { opacity: 0 }) }}>
              <span aria-hidden="true" style={{ fontFamily: MONO, color: DP_COLOR, fontSize: 15, paddingTop: 2 }}>{"0" + (i + 1)}</span>{f.sub + "."}
            </li>
          ))}
        </ul>
        <p style={{ margin: "0 0 10px", fontFamily: MONO, fontSize: 12.5, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: "#B8C8DA" }}>{"Benefits"}</p>
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexWrap: "wrap", gap: 8 }}>
          {dpBenefits.map((b, i) => <li key={b} className="bolt-anim" style={{ fontSize: 14, color: "#E2EAF2", padding: "6px 12px", borderRadius: 999, background: "rgba(52,211,153,0.08)", border: "1px solid rgba(52,211,153,0.3)", ...(inView ? { animation: `boltPop 0.4s ease-out ${1.1 + i * 0.08}s both` } : { opacity: 0 }) }}>{b}</li>)}
        </ul>
      </div>
    </div>
  );
}

function DpHeroTiles({ big = false }: { big?: boolean }) {
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.2);
  const tiles: { icon: BoltGlyph; head: string; label: string; sub: string }[] = [
    { icon: "db", head: "One foundation", label: "Governed domains", sub: "Shared by every application" },
    { icon: "repeat", head: "Built once", label: "Reusable data products", sub: "Power apps, analytics and AI" },
    { icon: "shield", head: "Controls by default", label: "Inherited, not reviewed in", sub: "Security, compliance, legal, governance" },
  ];
  return (
    <div ref={ref} style={{ display: "grid", gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${big ? 300 : 250}px), 1fr))`, gap: big ? 18 : 12 }}>
      {tiles.map((t, i) => (
        <div key={t.head} className="bolt-anim" style={{ background: "rgba(16,34,66,0.6)", border: `1px solid ${DP_COLOR}4D`, borderRadius: 12, padding: big ? "28px 30px" : "22px 24px", boxShadow: inView ? `0 0 32px ${DP_COLOR}14` : "none", transition: "box-shadow 1s ease", ...(inView ? { animation: `boltRise 0.6s cubic-bezier(.2,.7,.2,1) ${i * 0.12}s both` } : { opacity: 0 }) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <BoltGlyphIcon kind={t.icon} size={big ? 30 : 24} color={DP_COLOR} />
            <p style={{ fontSize: big ? 40 : 28, fontWeight: 700, letterSpacing: -0.5, color: DP_COLOR, margin: 0, lineHeight: 1.15 }}>{t.head}</p>
          </div>
          <p style={{ color: "#FFFFFF", fontSize: big ? 21 : 17, fontWeight: 600, margin: "10px 0 3px" }}>{t.label}</p>
          <p style={{ fontSize: big ? 18 : 15.5, color: "#B8C8DA", margin: 0 }}>{t.sub}</p>
        </div>
      ))}
    </div>
  );
}

function DataPlatformPage({ onNavigate }: { onNavigate: Navigate }) {
  const [presenting, setPresenting] = useState(false);
  const exitPresenter = React.useCallback(() => setPresenting(false), []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (presenting || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "p" || e.key === "P") { e.preventDefault(); setPresenting(true); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [presenting]);
  const sectionStyle: React.CSSProperties = { marginTop: 56, paddingTop: 48, borderTop: "1px solid rgba(184,200,218,0.16)", scrollMarginTop: 84 };
  const jump = (id: string, index: number) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "instant", block: "start" });
    document.getElementById(`bolt-0${index + 1}-title`)?.focus({ preventScroll: true });
  };
  return (
    <main id="dp-page" style={{ maxWidth: 1100, margin: "0 auto", padding: "40px clamp(16px, 2.5vw, 24px) 48px", color: "#E2EAF2", fontSize: 16, lineHeight: 1.5 }}>
      <style>{BOLT_CSS}</style>
      <header style={{ position: "relative" }}>
        <div aria-hidden="true" style={{ position: "absolute", top: -40, left: 0, right: 0, height: 380, pointerEvents: "none", backgroundImage: "radial-gradient(rgba(184,200,218,0.22) 1px, transparent 1.2px)", backgroundSize: "22px 22px", WebkitMaskImage: "radial-gradient(ellipse 70% 80% at 75% 35%, black 10%, transparent 75%)", maskImage: "radial-gradient(ellipse 70% 80% at 75% 35%, black 10%, transparent 75%)" }} />
        <div style={{ position: "relative", display: "flex", gap: "16px 32px", alignItems: "center", flexWrap: "wrap", marginBottom: 24 }}>
          <div style={{ flex: "1 1 480px", minWidth: 0 }}>
            <p style={{ margin: "0 0 8px", fontFamily: MONO, fontSize: 13, fontWeight: 600, letterSpacing: 1.4, textTransform: "uppercase", color: DP_COLOR }}>{"Bolt PaaS · Data layer"}</p>
            <div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
              <h1 style={{ fontSize: "clamp(34px, 4vw, 44px)", letterSpacing: -0.8, fontWeight: 700, color: "#FFFFFF", margin: 0, lineHeight: 1.15 }}>Bolt Data</h1>
              <BoltButton onClick={() => setPresenting(true)} aria-keyshortcuts="P" style={{ background: `${DP_COLOR}1F`, borderColor: DP_COLOR, color: DP_COLOR, padding: "6px 14px", minHeight: 38 }}>
                <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24"><path d="M7 4v16l13-8L7 4Z" fill="currentColor" /></svg>
                <span>Present</span><span style={{ fontSize: 12, fontWeight: 500, color: "#B8C8DA", border: "1px solid rgba(184,200,218,0.35)", borderRadius: 4, padding: "0 5px" }}>P</span>
              </BoltButton>
            </div>
            <p style={{ fontSize: 22, color: "#FFFFFF", fontWeight: 600, margin: "14px 0 0", maxWidth: 640, lineHeight: 1.4 }}>{"Transforming enterprise data into business capabilities through intent."}</p>
            <p style={{ fontSize: 18, color: "#D0DAE6", margin: "10px 0 0", maxWidth: 640, lineHeight: 1.55 }}>{"A governed foundation where data products, analytics and AI are built once, reused everywhere and inherit enterprise controls by default."}</p>
          </div>
          <div style={{ flex: "0 1 370px", minWidth: 260, marginLeft: "auto" }}>
            <BoltHeroStack litLayer="data" onLayer={(layer) => layer === "apps" ? onNavigate("solutions") : layer === "bolt" ? onNavigate("bolt") : jump("dp-domains", 1)} />
          </div>
        </div>
        <DpHeroTiles />
        <nav aria-label="Bolt Data page sections" style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 20 }}>
          {dpSections.map((section, index) => <BoltButton key={section.id} onClick={() => jump(section.id, index)} style={{ background: "transparent", padding: "8px 14px" }}><span style={{ color: DP_COLOR, fontFamily: MONO }}>{"0" + (index + 1)}</span><span>{section.label}</span><BoltIcon kind="down" /></BoltButton>)}
        </nav>
      </header>

      <section id="dp-why" aria-labelledby="bolt-01-title" style={sectionStyle}>
        <SectionTitle icon="layers" num="01" label="Why" title="Value trapped in silos" sub="Clinical, financial, operational, commercial and provider data sits in disconnected systems. Turning it into value has meant many specialized teams, long implementations and separate reviews." color={DP_COLOR} />
        <Reveal><DpRelayCompare /></Reveal>
      </section>

      <section id="dp-domains" aria-labelledby="bolt-02-title" style={sectionStyle}>
        <SectionTitle icon="db" num="02" label="Domains" title="A connected enterprise data foundation" sub="Governed domains are reusable enterprise assets, not project-specific datasets. They draw on application databases and enterprise analytical environments. Select a domain to see what it holds." color={DP_COLOR} />
        <Reveal><DpDomainHub /></Reveal>
      </section>

      <section id="dp-reuse" aria-labelledby="bolt-03-title" style={sectionStyle}>
        <SectionTitle icon="repeat" num="03" label="Reuse" title="Build once, use everywhere" sub="Instead of a separate warehouse, pipeline, report, API and app for every initiative, teams build governed data products once and reuse them across solutions." color={DP_COLOR} />
        <Reveal><DpReuse /></Reveal>
      </section>

      <section id="dp-trust" aria-labelledby="bolt-04-title" style={sectionStyle}>
        <SectionTitle icon="shield" num="04" label="Trust" title="Governance, compliance and legal by design" sub="Healthcare innovation has to balance speed with trust. Controls are built into the platform, so every product inherits them instead of waiting on separate reviews." color={DP_COLOR} />
        <Reveal><DpTrust /></Reveal>
      </section>

      <section id="dp-intent" aria-labelledby="bolt-05-title" style={sectionStyle}>
        <SectionTitle icon="target" num="05" label="Intent" title="One intent layer for apps and data" sub="Bolt translates business intent into the application. Bolt Data applies the same idea to data. Both are created through one experience and inherit the same controls." color={DP_COLOR} />
        <Reveal><DpIntentDemo /></Reveal>
      </section>

      <section id="dp-flywheel" aria-labelledby="bolt-06-title" style={sectionStyle}>
        <SectionTitle icon="trend" num="06" label="Flywheel" title="Value that compounds" sub="Every application, data domain and capability makes the next one faster and more valuable." color={DP_COLOR} />
        <Reveal><DpFlywheel /></Reveal>
      </section>

      <footer style={{ marginTop: 48, paddingTop: 28, borderTop: "1px solid rgba(184,200,218,0.25)", display: "flex", gap: 24, flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
        <p style={{ flex: "1 1 530px", fontSize: 18, color: "#D0DAE6", margin: 0, lineHeight: 1.6 }}><strong style={{ color: "#FFFFFF" }}>{"A connected, governed healthcare intelligence ecosystem."}</strong>{" Business teams turn ideas into applications, data products and AI through one experience."}</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <BoltButton onClick={() => onNavigate("bolt")} style={{ color: BOLT_COLOR, borderColor: BOLT_COLOR }}><span>Explore Bolt Build</span><BoltIcon kind="arrow" /></BoltButton>
          <BoltButton onClick={() => onNavigate("solutions")} style={{ color: "#93C5FD", borderColor: "#60A5FA" }}><span>See the Solutions</span><BoltIcon kind="arrow" /></BoltButton>
        </div>
      </footer>
      {presenting && <BoltPresenter deck="data" onExit={exitPresenter} onNavigate={(id) => { exitPresenter(); onNavigate(id); }} />}
    </main>
  );
}

// ============================================================
// SAVINGSIQ PAGE (GPO rebate modeling engine)
// ============================================================

const SIQ_COLOR = "#A3E635";

const siqSections = [
  { id: "siq-why", label: "Why" },
  { id: "siq-how", label: "How" },
  { id: "siq-try", label: "Try it" },
  { id: "siq-trust", label: "Trust" },
  { id: "siq-next", label: "Next" },
];

function SiqCompare() {
  const eb = (c: string): React.CSSProperties => ({ fontFamily: MONO, fontSize: 13, fontWeight: 600, letterSpacing: 1.2, textTransform: "uppercase", color: c, margin: "0 0 6px" });
  const row = (text: string, good: boolean) => (
    <li key={text} style={{ display: "flex", alignItems: "flex-start", gap: 10, fontSize: 15, color: good ? "#E2EAF2" : "#D0DAE6", lineHeight: 1.4 }}>
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" style={{ flexShrink: 0, marginTop: 2 }}>{good ? <path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke={SIQ_COLOR} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M7 7l10 10M17 7 7 17" fill="none" stroke="#F87171" strokeWidth="2.4" strokeLinecap="round" />}</svg>{text}
    </li>
  );
  const stat = (v: string, l: string, c: string) => <div><div style={{ fontSize: 28, fontWeight: 700, color: c, lineHeight: 1.1 }}>{v}</div><div style={{ fontSize: 14, color: "#B8C8DA", marginTop: 2 }}>{l}</div></div>;
  const left = (
    <div>
      <p style={eb("#B8C8DA")}>{"Today"}</p>
      <h3 style={{ fontSize: 19, color: "#FFFFFF", margin: 0 }}>A multi-tab Excel workbook</h3>
      <div style={{ display: "flex", gap: 28, margin: "14px 0 18px", flexWrap: "wrap" }}>{stat("~3 weeks", "of cross-functional effort", "#B8C8DA")}{stat("Static", "spreadsheet output", "#B8C8DA")}</div>
      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 10 }}>
        {["Tier logic lives in analysts' heads", "Contract terms read and calculated by hand", "One answer per spreadsheet; scenarios are copies", "Rate changes overwrite earlier numbers", "Hard to check against the source"].map((t) => row(t, false))}
      </ul>
    </div>
  );
  const right = (
    <div>
      <p style={eb(SIQ_COLOR)}>{"With SavingsIQ"}</p>
      <h3 style={{ fontSize: 19, color: "#FFFFFF", margin: 0 }}>A validated modeling engine</h3>
      <div style={{ display: "flex", gap: 28, margin: "14px 0 18px", flexWrap: "wrap" }}>{stat("Live", "economic comparison", SIQ_COLOR)}{stat("Side by side", "scenarios", SIQ_COLOR)}</div>
      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 10 }}>
        {["Contract rules encoded once, applied every time", "Every rate checked against its contract ceiling", "Compare programs side by side and see the delta", "Every assumption kept in a full audit trail", "Reconciled to the legacy workbook"].map((t) => row(t, true))}
      </ul>
    </div>
  );
  return <SplitCompareShell left={left} right={right} accent={SIQ_COLOR} label="Divider between the Excel workbook and SavingsIQ" />;
}

// How it works: six steps that light in sequence
const siqSteps: { title: string; sub: string; icon: BoltGlyph }[] = [
  { title: "Purchase data", sub: "Usage, spend, contract price and WAC by NDC", icon: "db" },
  { title: "Program resolution", sub: "Each product mapped to its contract program", icon: "link" },
  { title: "Rate assumption", sub: "Analyst sets a rebate rate per product and scenario", icon: "person" },
  { title: "Ceiling check", sub: "Rate validated against contract-derived ceilings", icon: "shield" },
  { title: "Rebate value", sub: "Quarterly and annual value, with quantity overrides", icon: "chart" },
  { title: "Compare & export", sub: "Scenarios side by side, delta, export and audit trail", icon: "repeat" },
];

function SiqPipeline({ big = false }: { big?: boolean }) {
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.3);
  return (
    <div ref={ref}>
      <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 160px), 1fr))", gap: 10 }}>
        {siqSteps.map((st, i) => (
          <li key={st.title} className="bolt-anim" style={{ position: "relative", borderRadius: 12, padding: big ? "18px 16px" : "16px 14px", background: "rgba(163,230,53,0.06)", border: "1px solid rgba(163,230,53,0.25)", ...(inView ? { animation: `boltIn 0.4s ease-out ${i * 0.08}s both, siqGlow 6s ease-in-out ${0.8 + i * 0.45}s infinite` } : { opacity: 0 }) }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
              <span aria-hidden="true" style={{ display: "inline-flex", width: 34, height: 34, borderRadius: "50%", alignItems: "center", justifyContent: "center", background: "rgba(163,230,53,0.14)" }}><BoltGlyphIcon kind={st.icon} size={18} color={SIQ_COLOR} /></span>
              <span style={{ fontFamily: MONO, fontSize: 13, color: SIQ_COLOR }}>{"0" + (i + 1)}</span>
            </div>
            <p style={{ margin: 0, fontSize: big ? 18 : 16, fontWeight: 700, color: "#FFFFFF", lineHeight: 1.3 }}>{st.title}</p>
            <p style={{ margin: "4px 0 0", fontSize: big ? 15 : 14, color: "#B8C8DA", lineHeight: 1.45 }}>{st.sub}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

// Interactive: drag a rate and watch the ceiling check respond (illustrative numbers)
const SIQ_SPEND = 1200000;
const SIQ_AGG = 12;
const SIQ_IND = 20;

function SiqCeilingDemo({ big = false }: { big?: boolean }) {
  const [rate, setRate] = useState(9);
  const [focused, setFocused] = useState(false);
  const state = rate <= SIQ_AGG ? "OK" : rate <= SIQ_IND ? "REVIEW" : "ERROR";
  const meta = {
    OK: { color: "#4ADE80", text: "At or below the aggregate ceiling." },
    REVIEW: { color: "#FBBF24", text: "Above the aggregate ceiling, but individual contract terms could justify it. Rationale required." },
    ERROR: { color: "#F87171", text: "Above every ceiling, with no contract pathway to support it." },
  }[state];
  const MAX = 30;
  const pct = (v: number) => `${(v / MAX) * 100}%`;
  const value = Math.round((SIQ_SPEND * rate) / 100);
  const fs = big ? 1.12 : 1;
  return (
    <Card style={{ padding: big ? "24px 28px" : "clamp(16px, 2.5vw, 24px)" }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <h3 style={{ margin: 0, fontSize: 20 * fs, color: "#FFFFFF" }}>Set a rebate rate</h3>
          <span style={{ fontSize: 13, fontWeight: 600, letterSpacing: 0.8, textTransform: "uppercase", color: "#93C5FD", border: "1px solid rgba(147,197,253,0.4)", borderRadius: 5, padding: "2px 8px" }}>{"Illustrative product"}</span>
        </div>
        <span style={{ fontSize: 14 * fs, color: "#B8C8DA" }}>{"Annual spend $1.2M · aggregate ceiling 12% · individual terms to 20%"}</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: 24, alignItems: "center" }}>
        <div>
          <div style={{ position: "relative", height: 34, borderRadius: 8, overflow: "hidden", background: "rgba(184,200,218,0.08)", outline: focused ? "3px solid #FFFFFF" : "none", outlineOffset: 4 }}>
            <div aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: pct(SIQ_AGG), background: "rgba(74,222,128,0.18)" }} />
            <div aria-hidden="true" style={{ position: "absolute", left: pct(SIQ_AGG), top: 0, bottom: 0, width: pct(SIQ_IND - SIQ_AGG), background: "rgba(251,191,36,0.18)" }} />
            <div aria-hidden="true" style={{ position: "absolute", left: pct(SIQ_IND), top: 0, bottom: 0, right: 0, background: "rgba(248,113,113,0.14)" }} />
            <div aria-hidden="true" style={{ position: "absolute", left: 0, top: 8, bottom: 8, width: pct(rate), borderRadius: 4, background: meta.color, transition: "width 0.15s ease, background 0.3s ease", boxShadow: `0 0 14px ${meta.color}88` }} />
            {[SIQ_AGG, SIQ_IND].map((c) => <div key={c} aria-hidden="true" style={{ position: "absolute", left: pct(c), top: 0, bottom: 0, width: 2, background: "#FFFFFF", opacity: 0.7 }} />)}
            <input type="range" className="bolt-range" min={0} max={MAX} step={0.5} value={rate} onChange={(e) => setRate(Number(e.target.value))} onFocus={(ev) => setFocused(ev.currentTarget.matches(":focus-visible"))} onBlur={() => setFocused(false)} aria-label="Assumed rebate rate" aria-valuetext={`${rate}% rebate rate: ${state}`} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", margin: 0, opacity: 0, cursor: "ew-resize" }} />
          </div>
          <div aria-hidden="true" style={{ position: "relative", height: 34, marginTop: 6, fontSize: 12.5, color: "#B8C8DA" }}>
            <span style={{ position: "absolute", left: 0 }}>{"0%"}</span>
            <span style={{ position: "absolute", left: pct(SIQ_AGG), transform: "translateX(-50%)", textAlign: "center", lineHeight: 1.3 }}>{"12%"}<br />{"aggregate"}</span>
            <span style={{ position: "absolute", left: pct(SIQ_IND), transform: "translateX(-50%)", textAlign: "center", lineHeight: 1.3 }}>{"20%"}<br />{"individual"}</span>
            <span style={{ position: "absolute", right: 0 }}>{"30%"}</span>
          </div>
          <p style={{ margin: "12px 0 0", fontSize: 14, color: "#7F93AE" }}>{"Drag the bar to change the analyst's assumed rate."}</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div style={{ borderRadius: 12, padding: "16px 18px", background: "rgba(16,34,66,0.7)", border: "1px solid rgba(184,200,218,0.2)" }}>
            <div style={{ fontSize: 13, color: "#B8C8DA" }}>{"Assumed rate"}</div>
            <div style={{ fontSize: 34 * fs, fontWeight: 700, color: "#FFFFFF", fontVariantNumeric: "tabular-nums" }}>{rate.toFixed(1) + "%"}</div>
            <div style={{ fontSize: 14, color: "#B8C8DA", marginTop: 2, fontVariantNumeric: "tabular-nums" }}>{"≈ $" + value.toLocaleString("en-US") + " / yr"}</div>
          </div>
          <div aria-live="polite" style={{ borderRadius: 12, padding: "16px 18px", background: `${meta.color}14`, border: `1.5px solid ${meta.color}`, boxShadow: `0 0 20px ${meta.color}33`, transition: "all 0.3s ease" }}>
            <div style={{ fontSize: 13, color: "#B8C8DA" }}>{"Ceiling check"}</div>
            <div key={state} className="bolt-anim" style={{ fontSize: 30 * fs, fontWeight: 800, color: meta.color, letterSpacing: 0.5, animation: "boltPop 0.35s ease-out both" }}>{state}</div>
            <div style={{ fontSize: 13.5, color: "#E2EAF2", marginTop: 2, lineHeight: 1.4 }}>{meta.text}</div>
          </div>
        </div>
      </div>
    </Card>
  );
}

// Interactive: switch the scenario's program and watch which products move
const siqBook: { name: string; native: "Standard" | "Differentiated"; std: number; diff: number }[] = [
  { name: "Product A", native: "Standard", std: 182000, diff: 182000 },
  { name: "Product B", native: "Standard", std: 96000, diff: 96000 },
  { name: "Product C", native: "Differentiated", std: 0, diff: 141000 },
  { name: "Product D", native: "Differentiated", std: 0, diff: 88000 },
  { name: "Product E", native: "Differentiated", std: 0, diff: 57000 },
];

function SiqScenarioDemo({ big = false }: { big?: boolean }) {
  const [diff, setDiff] = useState(false);
  const total = (d: boolean) => siqBook.reduce((s, p) => s + (d ? p.diff : p.std), 0);
  const max = Math.max(...siqBook.map((p) => p.diff));
  const fmt = (v: number) => "$" + Math.round(v / 1000).toLocaleString("en-US") + "K";
  const fs = big ? 1.1 : 1;
  const tab = (on: boolean, label: string, val: boolean) => (
    <button type="button" aria-pressed={on} onClick={() => setDiff(val)} style={{ fontFamily: "inherit", fontSize: 15 * fs, fontWeight: 700, padding: "8px 16px", borderRadius: 8, cursor: "pointer", border: `1.5px solid ${on ? SIQ_COLOR : "rgba(184,200,218,0.3)"}`, background: on ? "rgba(163,230,53,0.16)" : "transparent", color: on ? "#FFFFFF" : "#B8C8DA", transition: "all 0.2s ease" }}>{label}</button>
  );
  return (
    <Card style={{ padding: big ? "24px 28px" : "clamp(16px, 2.5vw, 24px)" }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <h3 style={{ margin: 0, fontSize: 20 * fs, color: "#FFFFFF" }}>Compare scenarios</h3>
          <span style={{ fontSize: 13, fontWeight: 600, letterSpacing: 0.8, textTransform: "uppercase", color: "#93C5FD", border: "1px solid rgba(147,197,253,0.4)", borderRadius: 5, padding: "2px 8px" }}>{"Illustrative book"}</span>
        </div>
        <div role="group" aria-label="Scenario program" style={{ display: "flex", gap: 8 }}>{tab(!diff, "Standard baseline", false)}{tab(diff, "Differentiated program", true)}</div>
      </div>
      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 8 }}>
        {siqBook.map((p) => {
          const v = diff ? p.diff : p.std;
          const moves = p.native === "Differentiated";
          return (
            <li key={p.name} style={{ display: "grid", gridTemplateColumns: "minmax(150px, 0.9fr) minmax(0, 2fr) 70px", gap: 12, alignItems: "center" }}>
              <span style={{ fontSize: 15 * fs, color: "#FFFFFF", fontWeight: 600 }}>{p.name}<span style={{ display: "block", fontSize: 12.5, fontWeight: 500, color: moves ? SIQ_COLOR : "#7F93AE" }}>{moves ? "Differentiated-native · moves" : "Standard-native · stays put"}</span></span>
              <span style={{ height: 14, borderRadius: 4, background: "rgba(184,200,218,0.08)", overflow: "hidden" }}>
                <span style={{ display: "block", height: "100%", width: `${(v / max) * 100}%`, borderRadius: 4, background: moves ? SIQ_COLOR : "#93A9C2", transition: "width 0.6s cubic-bezier(.2,.7,.2,1)" }} />
              </span>
              <span style={{ fontSize: 15 * fs, fontWeight: 700, color: v ? "#FFFFFF" : "#7F93AE", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{v ? fmt(v) : "$0"}</span>
            </li>
          );
        })}
      </ul>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "baseline", marginTop: 16, paddingTop: 14, borderTop: "1px solid rgba(184,200,218,0.16)" }}>
        <span aria-live="polite" style={{ fontSize: 17 * fs, color: "#FFFFFF", fontWeight: 700 }}>{"Annual rebate value: " + fmt(total(diff))}</span>
        <span style={{ fontSize: 16 * fs, fontWeight: 700, color: diff ? SIQ_COLOR : "#7F93AE", transition: "color 0.3s ease" }}>{diff ? "+" + fmt(total(true) - total(false)) + " vs Standard" : "Switch the program to see the delta"}</span>
      </div>
      <p style={{ margin: "10px 0 0", fontSize: 13.5, color: "#B8C8DA", lineHeight: 1.5 }}>{"Standard-native products keep their Standard terms in every scenario. Only products native to a differentiated program change, which is what makes the comparison honest."}</p>
    </Card>
  );
}

// Trust: append-only history, tenant isolation, reconciliation, test net
function SiqTrust() {
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.3);
  const cards: { title: string; icon: BoltGlyph; text: string }[] = [
    { title: "Nothing is overwritten", icon: "list", text: "Every rate change closes the old assumption and opens a new one. History is append-only, so every number can be traced." },
    { title: "Isolation in the database", icon: "shield", text: "Each customer's data is fenced off by the database itself, not just the app, which is what cleared multi-tenant approval." },
    { title: "Reconciled to the workbook", icon: "check", text: "A reconciliation harness compares outputs with the legacy Excel workbook, with zero unexplained differences." },
    { title: "A real test net", icon: "code", text: "132 automated unit and integration tests plus 24 end-to-end tests guard the calculation engine." },
  ];
  return (
    <div ref={ref} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 420px), 1fr))", gap: 16, alignItems: "start" }}>
      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))", gap: 12 }}>
        {cards.map((c, i) => (
          <li key={c.title} className="bolt-anim" style={{ borderRadius: 12, padding: "16px 16px", background: "rgba(16,34,66,0.6)", border: "1px solid rgba(163,230,53,0.25)", ...(inView ? { animation: `boltRise 0.55s cubic-bezier(.2,.7,.2,1) ${i * 0.12}s both` } : { opacity: 0 }) }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}><BoltGlyphIcon kind={c.icon} size={20} color={SIQ_COLOR} /><h3 style={{ margin: 0, fontSize: 16.5, color: "#FFFFFF" }}>{c.title}</h3></div>
            <p style={{ margin: 0, fontSize: 14.5, color: "#D0DAE6", lineHeight: 1.5 }}>{c.text}</p>
          </li>
        ))}
      </ul>
      <div style={{ borderRadius: 14, padding: "18px 20px", background: "#071226", border: "1px solid rgba(184,200,218,0.2)" }}>
        <p style={{ margin: "0 0 12px", fontFamily: MONO, fontSize: 12.5, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: "#B8C8DA" }}>{"Assumption history · Product C"}</p>
        {[
          { v: "14.0%", when: "Initial assumption", closed: true, d: 0.4 },
          { v: "16.5%", when: "Revised after contract review", closed: true, d: 1.0 },
          { v: "18.0%", when: "Current · rationale recorded", closed: false, d: 1.6 },
        ].map((r) => (
          <div key={r.v} className="bolt-anim" style={{ display: "grid", gridTemplateColumns: "70px 1fr auto", gap: 12, alignItems: "center", padding: "10px 12px", marginBottom: 8, borderRadius: 9, background: r.closed ? "rgba(184,200,218,0.05)" : "rgba(163,230,53,0.12)", border: `1px solid ${r.closed ? "rgba(184,200,218,0.18)" : SIQ_COLOR}`, ...(inView ? { animation: `boltIn 0.45s ease-out ${r.d}s both` } : { opacity: 0 }) }}>
            <span style={{ fontFamily: MONO, fontSize: 16, fontWeight: 700, color: r.closed ? "#B8C8DA" : "#FFFFFF", textDecoration: r.closed ? "line-through" : "none" }}>{r.v}</span>
            <span style={{ fontSize: 14, color: r.closed ? "#B8C8DA" : "#E2EAF2" }}>{r.when}</span>
            <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: 0.6, textTransform: "uppercase", color: r.closed ? "#7F93AE" : SIQ_COLOR }}>{r.closed ? "Closed" : "Open"}</span>
          </div>
        ))}
        <p style={{ margin: "6px 0 0", fontSize: 13, color: "#7F93AE" }}>{"Illustrative history. Older rows are closed, never deleted."}</p>
      </div>
    </div>
  );
}

// What's built and what's next, plus the three-leg target architecture
const siqBuilt = ["Scenario modeling across programs", "Quantity assumptions with proportional scaling", "Native program resolution", "Three-state ceiling check", "Append-only assumption history", "Tenant isolation", "Reconciliation harness", "Analyst workspace and CSV export"];
const siqNext = ["Contract tier ingestion from the contract tracker", "Product-share analysis", "Growth-assumption assist", "Clinical guardrails", "Pricing integration with Nova", "Member mode for retention and QBRs", "Auto-tiering", "Customer-facing experience"];
const siqLegs: { title: string; sub: string; icon: BoltGlyph; color: string }[] = [
  { title: "Pricing, NDC and volume", sub: "From Nova", icon: "db", color: "#10B981" },
  { title: "Manufacturer contract terms", sub: "From the contract tracker", icon: "briefcase", color: "#FBBF24" },
  { title: "Modeling layer", sub: "SavingsIQ: scenarios, assumptions, ceilings", icon: "chart", color: SIQ_COLOR },
];

function SiqNext() {
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.25);
  const list = (title: string, chip: string, chipColor: string, items: string[], done: boolean) => (
    <div style={{ borderRadius: 14, padding: "20px 22px", background: done ? "rgba(16,34,66,0.6)" : "linear-gradient(160deg, rgba(163,230,53,0.08), #071226)", border: `1px solid ${done ? "rgba(184,200,218,0.2)" : "rgba(163,230,53,0.35)"}` }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 12 }}>
        <h3 style={{ margin: 0, fontSize: 18, color: "#FFFFFF" }}>{title}</h3>
        <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: 0.6, textTransform: "uppercase", color: chipColor, border: `1px solid ${chipColor}88`, borderRadius: 5, padding: "2px 8px" }}>{chip}</span>
      </div>
      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 8 }}>
        {items.map((it, i) => (
          <li key={it} className="bolt-anim" style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 15, color: "#E2EAF2", ...(inView ? { animation: `boltIn 0.35s ease-out ${(done ? 0.1 : 0.6) + i * 0.08}s both` } : { opacity: 0 }) }}>
            {done
              ? <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" style={{ flexShrink: 0 }}><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke={SIQ_COLOR} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
              : <span aria-hidden="true" style={{ width: 9, height: 9, margin: "0 3.5px", borderRadius: "50%", border: `2px solid ${SIQ_COLOR}`, flexShrink: 0 }} />}
            {it}
          </li>
        ))}
      </ul>
    </div>
  );
  return (
    <div ref={ref}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 380px), 1fr))", gap: 14 }}>
        {list("Built and validated", "Prototype", SIQ_COLOR, siqBuilt, true)}
        {list("Next on Bolt", "Roadmap", "#FBBF24", siqNext, false)}
      </div>
      <div style={{ marginTop: 22 }}>
        <p style={{ margin: "0 0 12px", fontFamily: MONO, fontSize: 12.5, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: "#B8C8DA" }}>{"Target state: three legs, one comparison"}</p>
        <div className="siq-legs" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr)) auto minmax(180px, 0.9fr)", gap: 12, alignItems: "stretch" }}>
          {siqLegs.map((l, i) => (
            <div key={l.title} className="bolt-anim" style={{ borderRadius: 12, padding: "14px 16px", background: "rgba(16,34,66,0.6)", border: `1px solid ${l.color}66`, borderTop: `3px solid ${l.color}`, ...(inView ? { animation: `boltRise 0.5s cubic-bezier(.2,.7,.2,1) ${1.0 + i * 0.15}s both` } : { opacity: 0 }) }}>
              <BoltGlyphIcon kind={l.icon} size={20} color={l.color} />
              <p style={{ margin: "8px 0 2px", fontSize: 15.5, fontWeight: 700, color: "#FFFFFF", lineHeight: 1.3 }}>{l.title}</p>
              <p style={{ margin: 0, fontSize: 13.5, color: "#B8C8DA" }}>{l.sub}</p>
            </div>
          ))}
          <span aria-hidden="true" className="bolt-harness-arrow" style={{ alignSelf: "center", display: "inline-flex", width: 34, height: 34, borderRadius: "50%", alignItems: "center", justifyContent: "center", background: "rgba(163,230,53,0.14)", border: `1px solid ${SIQ_COLOR}88` }}>
            <svg width="16" height="16" viewBox="0 0 24 24"><path d="M4 12h16m-6-6 6 6-6 6" fill="none" stroke={SIQ_COLOR} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
          <div className="bolt-anim" style={{ borderRadius: 12, padding: "14px 16px", background: "linear-gradient(160deg, rgba(163,230,53,0.22), rgba(163,230,53,0.08))", border: `1.5px solid ${SIQ_COLOR}`, display: "flex", flexDirection: "column", justifyContent: "center", ...(inView ? { animation: "boltPop 0.5s ease-out 1.6s both" } : { opacity: 0 }) }}>
            <p style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#FFFFFF" }}>{"The economic comparison"}</p>
            <p style={{ margin: "4px 0 0", fontSize: 13.5, color: "#E2EAF2" }}>{"What a practice earns with McKesson versus its incumbent"}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function SiqHeroTiles() {
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.2);
  const tiles = [
    { head: "~3 weeks", label: "Today, per comparison", sub: "Cross-functional effort, static spreadsheet" },
    { head: "Traceable", label: "Every assumption", sub: "Who changed what, when and why" },
    { head: "Reconciled", label: "To the legacy workbook", sub: "Zero unexplained differences" },
  ];
  return (
    <div ref={ref} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 250px), 1fr))", gap: 12 }}>
      {tiles.map((t, i) => (
        <div key={t.head} className="bolt-anim" style={{ background: "rgba(16,34,66,0.6)", border: `1px solid ${SIQ_COLOR}4D`, borderRadius: 12, padding: "22px 24px", ...(inView ? { animation: `boltRise 0.6s cubic-bezier(.2,.7,.2,1) ${i * 0.12}s both` } : { opacity: 0 }) }}>
          <p style={{ fontSize: 30, fontWeight: 700, letterSpacing: -0.5, color: SIQ_COLOR, margin: 0, lineHeight: 1.15 }}>{t.head}</p>
          <p style={{ color: "#FFFFFF", fontSize: 17, fontWeight: 600, margin: "10px 0 3px" }}>{t.label}</p>
          <p style={{ fontSize: 15.5, color: "#B8C8DA", margin: 0 }}>{t.sub}</p>
        </div>
      ))}
    </div>
  );
}

function SavingsIQPage({ onNavigate }: { onNavigate: Navigate }) {
  const sectionStyle: React.CSSProperties = { marginTop: 56, paddingTop: 48, borderTop: "1px solid rgba(184,200,218,0.16)", scrollMarginTop: 84 };
  const jump = (id: string, index: number) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "instant", block: "start" });
    document.getElementById(`bolt-0${index + 1}-title`)?.focus({ preventScroll: true });
  };
  return (
    <main id="siq-page" style={{ maxWidth: 1100, margin: "0 auto", padding: "40px clamp(16px, 2.5vw, 24px) 48px", color: "#E2EAF2", fontSize: 16, lineHeight: 1.5 }}>
      <style>{BOLT_CSS}</style>
      <header style={{ position: "relative", marginBottom: 8 }}>
        <div aria-hidden="true" style={{ position: "absolute", top: -40, left: 0, right: 0, height: 320, pointerEvents: "none", backgroundImage: "radial-gradient(rgba(184,200,218,0.2) 1px, transparent 1.2px)", backgroundSize: "22px 22px", WebkitMaskImage: "radial-gradient(ellipse 60% 80% at 80% 30%, black 10%, transparent 75%)", maskImage: "radial-gradient(ellipse 60% 80% at 80% 30%, black 10%, transparent 75%)" }} />
        <div style={{ position: "relative", maxWidth: 760 }}>
          <p style={{ margin: "0 0 8px", fontFamily: MONO, fontSize: 13, fontWeight: 600, letterSpacing: 1.4, textTransform: "uppercase", color: SIQ_COLOR }}>{"Solutions · GPO rebate modeling"}</p>
          <div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
            <h1 style={{ fontSize: "clamp(34px, 4vw, 44px)", letterSpacing: -0.8, fontWeight: 700, color: "#FFFFFF", margin: 0, lineHeight: 1.15 }}>SavingsIQ</h1>
            <span style={{ fontFamily: MONO, fontSize: 12, fontWeight: 600, color: "#F59E0B", background: "rgba(245,158,11,0.12)", border: "1px solid rgba(245,158,11,0.3)", borderRadius: 4, padding: "3px 8px" }}>{"Prototype"}</span>
          </div>
          <p style={{ fontSize: 22, color: "#FFFFFF", fontWeight: 600, margin: "14px 0 0", lineHeight: 1.4 }}>{"Turning weeks of rebate analysis into a live economic comparison."}</p>
          <p style={{ fontSize: 18, color: "#D0DAE6", margin: "10px 0 0", lineHeight: 1.55 }}>{"Models pharmaceutical rebate value for GPO prospects and members across oncology and multispecialty contract programs, so McKesson can show a practice what it earns with us versus its incumbent."}</p>
        </div>
        <div style={{ marginTop: 24 }}><SiqHeroTiles /></div>
        <nav aria-label="SavingsIQ page sections" style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 20 }}>
          {siqSections.map((section, index) => <BoltButton key={section.id} onClick={() => jump(section.id, index)} style={{ background: "transparent", padding: "8px 14px" }}><span style={{ color: SIQ_COLOR, fontFamily: MONO }}>{"0" + (index + 1)}</span><span>{section.label}</span><BoltIcon kind="down" /></BoltButton>)}
        </nav>
      </header>

      <section id="siq-why" aria-labelledby="bolt-01-title" style={sectionStyle}>
        <SectionTitle icon="briefcase" num="01" label="Why" title="The deciding artifact takes three weeks" sub="When McKesson competes for an oncology practice, the deciding artifact is an economic comparison. Today it takes weeks of cross-functional work and lands as a static spreadsheet." color={SIQ_COLOR} />
        <Reveal><SiqCompare /></Reveal>
      </section>

      <section id="siq-how" aria-labelledby="bolt-02-title" style={sectionStyle}>
        <SectionTitle icon="layers" num="02" label="How" title="From purchase data to a defensible number" sub="Contract rules that lived in analysts' heads are encoded once and applied every time." color={SIQ_COLOR} />
        <Reveal><SiqPipeline /></Reveal>
      </section>

      <section id="siq-try" aria-labelledby="bolt-03-title" style={sectionStyle}>
        <SectionTitle icon="target" num="03" label="Try it" title="Every rate is checked. Every scenario is honest." sub="Two rules that took subject-matter experts to get right: a three-state ceiling check, and a program rule that only moves the products a program actually covers." color={SIQ_COLOR} />
        <Reveal><SiqCeilingDemo /></Reveal>
        <div style={{ height: 16 }} />
        <Reveal><SiqScenarioDemo /></Reveal>
      </section>

      <section id="siq-trust" aria-labelledby="bolt-04-title" style={sectionStyle}>
        <SectionTitle icon="shield" num="04" label="Trust" title="Built to be audited" sub="Pricing guarantees can depend on these numbers, so the engine is designed to be traceable, isolated and tested." color={SIQ_COLOR} />
        <Reveal><SiqTrust /></Reveal>
      </section>

      <section id="siq-next" aria-labelledby="bolt-05-title" style={sectionStyle}>
        <SectionTitle icon="trend" num="05" label="Next" title="From prototype to platform" sub="A working, validated prototype built with Claude Code, now handed to the Bolt team to build out. Customer-facing use follows compliance approval." color={SIQ_COLOR} />
        <Reveal><SiqNext /></Reveal>
      </section>

      <footer style={{ marginTop: 48, paddingTop: 28, borderTop: "1px solid rgba(184,200,218,0.25)", display: "flex", gap: 24, flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
        <p style={{ flex: "1 1 480px", fontSize: 18, color: "#D0DAE6", margin: 0, lineHeight: 1.6 }}><strong style={{ color: "#FFFFFF" }}>{"A competitive differentiator for GPO."}</strong>{" Prototyped with Claude Code, carried forward on Bolt."}</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <BoltButton onClick={() => onNavigate("bolt")} style={{ color: BOLT_COLOR, borderColor: BOLT_COLOR }}><span>Bolt Build</span><BoltIcon kind="arrow" /></BoltButton>
          <BoltButton onClick={() => onNavigate("dataplatform")} style={{ color: DP_COLOR, borderColor: DP_COLOR }}><span>Bolt Data</span><BoltIcon kind="arrow" /></BoltButton>
          <BoltButton onClick={() => onNavigate("solutions")} style={{ color: "#93C5FD", borderColor: "#60A5FA" }}><span>All Solutions</span><BoltIcon kind="arrow" /></BoltButton>
        </div>
      </footer>
    </main>
  );
}

// ============================================================
// SOLUTION PAGE KIT
// ============================================================

// ============================================================
// SOLUTION PAGE KIT — shared modern layout for every solution page
// ============================================================

const solSectionStyle: React.CSSProperties = { marginTop: 56, paddingTop: 48, borderTop: "1px solid rgba(184,200,218,0.16)", scrollMarginTop: 84 };
const solVar = (color: string) => ({ "--sol": color } as React.CSSProperties);

function solJump(id: string, index: number) {
  document.getElementById(id)?.scrollIntoView({ behavior: "instant", block: "start" });
  document.getElementById(`bolt-0${index + 1}-title`)?.focus({ preventScroll: true });
}

function SolPage({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <main id={id} style={{ maxWidth: 1100, margin: "0 auto", padding: "40px clamp(16px, 2.5vw, 24px) 48px", color: "#E2EAF2", fontSize: 16, lineHeight: 1.5 }}>
      <style>{BOLT_CSS}</style>
      {children}
    </main>
  );
}

type SolTile = { head: string; label: string; sub: string };

function SolHero({ eyebrow, name, status, statusColor = "#B8C8DA", color, line1, line2, tiles, sections, visual }: { eyebrow: string; name: string; status?: string; statusColor?: string; color: string; line1: string; line2: string; tiles: SolTile[]; sections: { id: string; label: string }[]; visual?: React.ReactNode }) {
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.2);
  return (
    <header style={{ position: "relative", marginBottom: 8 }}>
      <div aria-hidden="true" style={{ position: "absolute", top: -40, left: 0, right: 0, height: 320, pointerEvents: "none", backgroundImage: "radial-gradient(rgba(184,200,218,0.2) 1px, transparent 1.2px)", backgroundSize: "22px 22px", WebkitMaskImage: "radial-gradient(ellipse 60% 80% at 80% 30%, black 10%, transparent 75%)", maskImage: "radial-gradient(ellipse 60% 80% at 80% 30%, black 10%, transparent 75%)" }} />
      <div style={{ position: "relative", display: "flex", gap: "16px 32px", alignItems: "center", flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 520px", minWidth: 0, maxWidth: visual ? undefined : 780 }}>
          <p style={{ margin: "0 0 8px", fontFamily: MONO, fontSize: 13, fontWeight: 600, letterSpacing: 1.4, textTransform: "uppercase", color }}>{eyebrow}</p>
          <div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
            <h1 style={{ fontSize: "clamp(34px, 4vw, 44px)", letterSpacing: -0.8, fontWeight: 700, color: "#FFFFFF", margin: 0, lineHeight: 1.15 }}>{name}</h1>
            {status && <span style={{ fontFamily: MONO, fontSize: 12, fontWeight: 600, color: statusColor, background: `${statusColor}1F`, border: `1px solid ${statusColor}55`, borderRadius: 4, padding: "3px 8px" }}>{status}</span>}
          </div>
          <p style={{ fontSize: 22, color: "#FFFFFF", fontWeight: 600, margin: "14px 0 0", lineHeight: 1.4 }}>{line1}</p>
          <p style={{ fontSize: 18, color: "#D0DAE6", margin: "10px 0 0", lineHeight: 1.55 }}>{line2}</p>
        </div>
        {visual && <div style={{ flex: "0 1 380px", minWidth: 260, marginLeft: "auto" }}>{visual}</div>}
      </div>
      <div ref={ref} style={{ marginTop: 24, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 250px), 1fr))", gap: 12 }}>
        {tiles.map((t, i) => (
          <div key={t.head + t.label} className="bolt-anim" style={{ background: "rgba(16,34,66,0.6)", border: `1px solid ${color}4D`, borderRadius: 12, padding: "22px 24px", boxShadow: inView ? `0 0 32px ${color}14` : "none", transition: "box-shadow 1s ease", ...(inView ? { animation: `boltRise 0.6s cubic-bezier(.2,.7,.2,1) ${i * 0.12}s both` } : { opacity: 0 }) }}>
            <p style={{ fontSize: 30, fontWeight: 700, letterSpacing: -0.5, color, margin: 0, lineHeight: 1.15 }}>{t.head}</p>
            <p style={{ color: "#FFFFFF", fontSize: 17, fontWeight: 600, margin: "10px 0 3px" }}>{t.label}</p>
            <p style={{ fontSize: 15.5, color: "#B8C8DA", margin: 0 }}>{t.sub}</p>
          </div>
        ))}
      </div>
      <nav aria-label={`${name} page sections`} style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 20 }}>
        {sections.map((section, index) => <BoltButton key={section.id} onClick={() => solJump(section.id, index)} style={{ background: "transparent", padding: "8px 14px" }}><span style={{ color, fontFamily: MONO }}>{"0" + (index + 1)}</span><span>{section.label}</span><BoltIcon kind="down" /></BoltButton>)}
      </nav>
    </header>
  );
}

function SolSection({ id, num, label, title, sub, icon, color, children }: { id: string; num: string; label: string; title: string; sub?: string; icon: BoltGlyph; color: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`bolt-${num}-title`} style={solSectionStyle}>
      <SectionTitle icon={icon} num={num} label={label} title={title} sub={sub} color={color} />
      <Reveal>{children}</Reveal>
    </section>
  );
}

// Drag-to-compare built from a before/after table
function SolSplit({ rows, color, todayTitle, newTitle, newLabel, label }: { rows: { dimension: string; before: string; after: string }[]; color: string; todayTitle: string; newTitle: string; newLabel: string; label: string }) {
  const eb = (c: string): React.CSSProperties => ({ fontFamily: MONO, fontSize: 13, fontWeight: 600, letterSpacing: 1.2, textTransform: "uppercase", color: c, margin: "0 0 6px" });
  const list = (good: boolean) => (
    <ul style={{ listStyle: "none", margin: "14px 0 0", padding: 0, display: "grid", gap: 12 }}>
      {rows.map((r) => (
        <li key={r.dimension} style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" style={{ flexShrink: 0, marginTop: 3 }}>{good ? <path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke={color} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M7 7l10 10M17 7 7 17" fill="none" stroke="#F87171" strokeWidth="2.4" strokeLinecap="round" />}</svg>
          <span style={{ minWidth: 0 }}>
            <span style={{ display: "block", fontSize: 12.5, fontWeight: 700, letterSpacing: 0.6, textTransform: "uppercase", color: "#7F93AE" }}>{r.dimension}</span>
            <span style={{ display: "block", fontSize: 15, color: good ? "#E2EAF2" : "#D0DAE6", lineHeight: 1.4 }}>{good ? r.after : r.before}</span>
          </span>
        </li>
      ))}
    </ul>
  );
  const left = <div><p style={eb("#B8C8DA")}>{"Today"}</p><h3 style={{ fontSize: 19, color: "#FFFFFF", margin: 0 }}>{todayTitle}</h3>{list(false)}</div>;
  const right = <div><p style={eb(color)}>{newLabel}</p><h3 style={{ fontSize: 19, color: "#FFFFFF", margin: 0 }}>{newTitle}</h3>{list(true)}</div>;
  return <SplitCompareShell left={left} right={right} accent={color} label={label} />;
}

// Steps that light in sequence
function SolSteps({ steps, color, big = false }: { steps: { title: string; sub: string; icon?: BoltGlyph; nick?: string }[]; color: string; big?: boolean }) {
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.3);
  return (
    <div ref={ref} style={solVar(color)}>
      <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${steps.length > 5 ? 160 : 180}px), 1fr))`, gap: 10 }}>
        {steps.map((st, i) => (
          <li key={st.title} className="bolt-anim" style={{ borderRadius: 12, padding: big ? "18px 16px" : "16px 14px", background: `${color}0F`, border: `1px solid ${color}40`, ...(inView ? { animation: `boltIn 0.4s ease-out ${i * 0.08}s both, solGlow 6s ease-in-out ${0.8 + i * 0.45}s infinite` } : { opacity: 0 }) }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
              <span aria-hidden="true" style={{ display: "inline-flex", width: 34, height: 34, borderRadius: "50%", alignItems: "center", justifyContent: "center", background: `${color}24` }}><BoltGlyphIcon kind={st.icon || "bolt"} size={18} color={color} /></span>
              <span style={{ fontFamily: MONO, fontSize: 13, color }}>{"0" + (i + 1)}</span>
            </div>
            <p style={{ margin: 0, fontSize: big ? 18 : 16, fontWeight: 700, color: "#FFFFFF", lineHeight: 1.3 }}>{st.title}</p>
            {st.nick && <p style={{ margin: "2px 0 0", fontSize: 13.5, fontWeight: 600, color }}>{st.nick}</p>}
            <p style={{ margin: "6px 0 0", fontSize: big ? 15 : 14, color: "#B8C8DA", lineHeight: 1.45 }}>{st.sub}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

// Selectable tabs with an animated detail panel
function SolTabs({ items, color }: { items: { name: string; color?: string; status?: string; statusColor?: string; description: string; highlights: string[] }[]; color: string }) {
  const [active, setActive] = useState(0);
  const sel = items[active];
  const c = sel.color || color;
  return (
    <div>
      <div role="tablist" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {items.map((it, i) => {
          const on = i === active;
          const ic = it.color || color;
          return (
            <button key={it.name} type="button" role="tab" aria-selected={on} onClick={() => setActive(i)} style={{ fontFamily: "inherit", display: "inline-flex", alignItems: "center", gap: 8, fontSize: 15, fontWeight: 700, padding: "9px 14px", borderRadius: 9, cursor: "pointer", border: `1.5px solid ${on ? ic : "rgba(184,200,218,0.25)"}`, background: on ? `${ic}22` : "rgba(16,34,66,0.6)", color: on ? "#FFFFFF" : "#D0DAE6", boxShadow: on ? `0 0 16px ${ic}44` : "none", transition: "all 0.2s ease" }}>
              <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: "50%", background: ic }} />{it.name}
              {it.status && <span style={{ fontFamily: MONO, fontSize: 11, fontWeight: 600, color: it.statusColor || "#B8C8DA", border: `1px solid ${(it.statusColor || "#B8C8DA")}66`, borderRadius: 4, padding: "1px 6px" }}>{it.status}</span>}
            </button>
          );
        })}
      </div>
      <div role="tabpanel" key={sel.name} className="bolt-anim" style={{ marginTop: 12, borderRadius: 14, padding: "20px 24px", background: `linear-gradient(160deg, ${c}14, rgba(16,34,66,0.65) 60%)`, border: `1px solid ${c}55`, animation: "boltIn 0.35s ease-out both" }}>
        <p style={{ margin: "0 0 14px", fontSize: 17, color: "#E2EAF2", lineHeight: 1.6, maxWidth: 860 }}>{sel.description}</p>
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: "8px 20px" }}>
          {sel.highlights.map((h, k) => (
            <li key={h} className="bolt-anim" style={{ display: "flex", alignItems: "flex-start", gap: 9, fontSize: 15, color: "#E2EAF2", lineHeight: 1.45, animation: `boltIn 0.3s ease-out ${0.08 + k * 0.05}s both` }}>
              <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" style={{ flexShrink: 0, marginTop: 3 }}><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke={c} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /></svg>{h}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// Glide Platform connections: intelligence services, data domains, extra card
function SolPlatform({ color, intelligence, data, extra, onNavigate }: { color: string; intelligence: string[]; data: string[]; extra?: { title: string; text: string; label: string; target: string; linkColor: string }; onNavigate: Navigate }) {
  const card = (title: string, body: React.ReactNode, link: React.ReactNode) => (
    <div style={{ borderRadius: 14, padding: "18px 20px", background: "rgba(16,34,66,0.6)", border: "1px solid rgba(184,200,218,0.2)", display: "flex", flexDirection: "column", gap: 14 }}>
      <p style={{ margin: 0, fontFamily: MONO, fontSize: 12.5, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: "#B8C8DA" }}>{title}</p>
      <div style={{ flex: 1 }}>{body}</div>
      <div>{link}</div>
    </div>
  );
  const chips = (items: string[], colorFor: (s: string) => string) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
      {items.map((d) => { const cc = colorFor(d); return <span key={d} style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 14, color: "#E2EAF2", background: `${cc}1A`, border: `1px solid ${cc}55`, borderRadius: 999, padding: "5px 12px" }}><span aria-hidden="true" style={{ width: 7, height: 7, borderRadius: "50%", background: cc }} />{d}</span>; })}
    </div>
  );
  const domainColor = (name: string) => (dataLayer.find((d) => d.title === name) || { color: DP_COLOR }).color;
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: 12 }}>
      {intelligence.length > 0 && card("Built on Bolt · intelligence services", chips(intelligence, () => color), <BoltButton onClick={() => onNavigate("bolt")} style={{ color: BOLT_COLOR, borderColor: BOLT_COLOR, padding: "8px 14px" }}><span>Bolt Build</span><BoltIcon kind="arrow" /></BoltButton>)}
      {data.length > 0 && card("Bolt Data · governed domains", chips(data, domainColor), <BoltButton onClick={() => onNavigate("dataplatform")} style={{ color: DP_COLOR, borderColor: DP_COLOR, padding: "8px 14px" }}><span>Bolt Data</span><BoltIcon kind="arrow" /></BoltButton>)}
      {extra && card(extra.title, <p style={{ margin: 0, fontSize: 15.5, color: "#E2EAF2", lineHeight: 1.55 }}>{extra.text}</p>, <BoltButton onClick={() => onNavigate(extra.target)} style={{ color: extra.linkColor, borderColor: extra.linkColor, padding: "8px 14px" }}><span>{extra.label}</span><BoltIcon kind="arrow" /></BoltButton>)}
    </div>
  );
}

function SolFooter({ strong, text, onNavigate, cta = { label: "All Solutions", target: "solutions", color: "#93C5FD" } }: { strong: string; text: string; onNavigate: Navigate; cta?: { label: string; target: string; color: string } }) {
  return (
    <footer style={{ marginTop: 48, paddingTop: 28, borderTop: "1px solid rgba(184,200,218,0.25)", display: "flex", gap: 24, flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
      <p style={{ flex: "1 1 480px", fontSize: 18, color: "#D0DAE6", margin: 0, lineHeight: 1.6 }}><strong style={{ color: "#FFFFFF" }}>{strong}</strong>{" " + text}</p>
      <BoltButton onClick={() => onNavigate(cta.target)} style={{ color: cta.color, borderColor: cta.color }}><span>{cta.label}</span><BoltIcon kind="arrow" /></BoltButton>
    </footer>
  );
}


// ============================================================
// TITAN PAGE (modern)
// ============================================================

const TITAN_COLOR = "#F59E0B";
const titanStepIcons: BoltGlyph[] = ["eye", "list", "layers", "shield", "app"];

function TitanDetectDemo() {
  const [detected, setDetected] = useState(false);
  const rows = [{ k: "Payer", v: "Sample Commercial Plan" }, { k: "Drug class", v: "Long-acting G-CSF" }, { k: "Preferred", v: "Biosimilar products (Appendix B)" }, { k: "Step therapy", v: "Required before reference product" }, { k: "Exception", v: "Clinical exception allowed" }, { k: "Effective", v: "First of next month" }];
  return (
    <Card style={{ padding: "clamp(16px, 2.5vw, 24px)" }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <h3 style={{ margin: 0, fontSize: 20, color: "#FFFFFF" }}>Policy change detected</h3>
          <span style={{ fontSize: 13, fontWeight: 600, letterSpacing: 0.8, textTransform: "uppercase", color: "#93C5FD", border: "1px solid rgba(147,197,253,0.4)", borderRadius: 5, padding: "2px 8px" }}>{"Illustrative"}</span>
        </div>
        <BoltButton onClick={() => setDetected(!detected)} style={detected ? { background: "transparent" } : { background: TITAN_COLOR, color: "#0B1A33", borderColor: TITAN_COLOR }}><span>{detected ? "Reset" : "Run detection"}</span>{!detected && <BoltIcon kind="arrow" />}</BoltButton>
      </div>
      <div className="bolt-harness" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto minmax(0, 1fr)", gap: 12, alignItems: "stretch" }}>
        <div style={{ background: "#071226", border: "1px solid rgba(184,200,218,0.2)", borderRadius: 12, padding: "16px 18px", position: "relative", overflow: "hidden" }}>
          <p style={{ margin: "0 0 10px", fontSize: 12.5, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: "#B8C8DA" }}>{"Payer policy document (excerpt)"}</p>
          <p style={{ margin: 0, fontFamily: MONO, fontSize: 13.5, color: "#B8C8DA", lineHeight: 1.75 }}>{"Sample Commercial Plan, Medical Drug Policy, Section 4.2 (revised). Coverage of reference long-acting G-CSF products requires documented trial and failure of a preferred biosimilar unless a clinical exception applies. Preferred products are listed in Appendix B. Changes take effect on the first day of the following month."}</p>
          {detected && <span aria-hidden="true" className="bolt-anim" style={{ position: "absolute", left: 0, right: 0, height: 40, background: `linear-gradient(transparent, ${TITAN_COLOR}33, transparent)`, animation: "titanScan 1.2s ease-in-out 1 both" }} />}
        </div>
        <span aria-hidden="true" className="bolt-harness-arrow" style={{ alignSelf: "center", display: "inline-flex", width: 36, height: 36, borderRadius: "50%", alignItems: "center", justifyContent: "center", background: detected ? `${TITAN_COLOR}2A` : "rgba(184,200,218,0.06)", border: `1px solid ${detected ? TITAN_COLOR : "rgba(184,200,218,0.25)"}`, transition: "all 0.3s ease" }}>
          <svg width="16" height="16" viewBox="0 0 24 24"><path d="M4 12h16m-6-6 6 6-6 6" fill="none" stroke={detected ? TITAN_COLOR : "#7F93AE"} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
        <div aria-live="polite" style={{ background: detected ? `${TITAN_COLOR}10` : "rgba(16,34,66,0.5)", border: `1px solid ${detected ? TITAN_COLOR + "66" : "rgba(184,200,218,0.15)"}`, borderRadius: 12, padding: "16px 18px", transition: "all 0.3s ease" }}>
          <p style={{ margin: "0 0 12px", fontSize: 12.5, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: detected ? TITAN_COLOR : "#B8C8DA" }}>{"Structured coverage rule"}</p>
          {detected ? (
            <div style={{ display: "grid", gap: 9 }}>
              {rows.map((row, i) => (
                <div key={row.k} className="bolt-anim" style={{ display: "grid", gridTemplateColumns: "110px 1fr", gap: 10, animation: `boltIn 0.35s ease-out ${0.9 + i * 0.15}s both` }}>
                  <span style={{ fontSize: 12.5, fontWeight: 700, letterSpacing: 0.5, textTransform: "uppercase", color: "#B8C8DA" }}>{row.k}</span>
                  <span style={{ fontSize: 15, color: "#FFFFFF" }}>{row.v}</span>
                </div>
              ))}
            </div>
          ) : <p style={{ margin: 0, fontSize: 15, color: "#B8C8DA" }}>{"Run detection to see Titan turn the document into a structured coverage rule."}</p>}
        </div>
      </div>
      <p style={{ margin: "12px 0 0", fontSize: 13, color: "#7F93AE" }}>{"Illustrative payer and policy text. Not a real policy."}</p>
    </Card>
  );
}

function TitanPage({ onNavigate }: { onNavigate: Navigate }) {
  const sections = [{ id: "ti-why", label: "Why" }, { id: "ti-how", label: "How" }, { id: "ti-see", label: "See it" }, { id: "ti-platform", label: "Platform" }];
  return (
    <SolPage id="titan-page">
      <SolHero eyebrow="Solutions · Payer policy intelligence" name="Titan" status="Live" statusColor="#10B981" color={TITAN_COLOR}
        line1="The right drug, verified before treatment, not after a denial."
        line2="Titan continuously monitors formularies, step therapy requirements and preferred drug lists across oncology drugs and biosimilars, ending the quarterly manual grind of tracking payer policy."
        tiles={[{ head: "24/7", label: "Payer surveillance", sub: "Oncology drugs and biosimilars" }, { head: "Structured", label: "Formulary + step therapy", sub: "Rules extracted automatically" }, { head: "UI + API", label: "Delivered where needed", sub: "Clean interface and real-time API" }]}
        sections={sections} />
      <SolSection id="ti-why" num="01" label="Why" title="Policy changes don't wait for the quarter" sub="Payer policies shift mid-quarter. Checking them by hand means treatment decisions are made on information that may already be out of date." icon="eye" color={TITAN_COLOR}>
        <SolSplit rows={titanBeforeAfter} color={TITAN_COLOR} todayTitle="Quarterly, manual policy checks" newTitle="Continuous, verified coverage intelligence" newLabel="With Titan" label="Divider between manual policy tracking and Titan" />
      </SolSection>
      <SolSection id="ti-how" num="02" label="How" title="From messy documents to verified rules" sub="Five stages run continuously, so practices act on current coverage information." icon="layers" color={TITAN_COLOR}>
        <SolSteps color={TITAN_COLOR} steps={titanStages.map((s, i) => ({ title: s.stage, nick: s.nickname, sub: s.desc, icon: titanStepIcons[i] }))} />
      </SolSection>
      <SolSection id="ti-see" num="03" label="See it" title="A policy update, structured in seconds" sub="Titan reads the revised policy and turns it into a rule a practice can act on." icon="target" color={TITAN_COLOR}>
        <TitanDetectDemo />
      </SolSection>
      <SolSection id="ti-platform" num="04" label="Platform" title="On Bolt PaaS" sub="Titan runs on Bolt, draws on governed data domains, and feeds other solutions." icon="link" color={TITAN_COLOR}>
        <SolPlatform color={TITAN_COLOR} intelligence={["Agents", "AI Prompting Tools"]} data={["Payer Policy Surveillance", "Biosimilar Utilization"]} extra={{ title: "Feeds", text: "Titan's payer policy intelligence is a live data source for " + PRACTICE_NAME + "'s partnership reviews.", label: PRACTICE_NAME, target: "skynet", linkColor: "#F87171" }} onNavigate={onNavigate} />
      </SolSection>
      <SolFooter strong="Removes administrative barriers for cancer patients." text="The right drug is verified before treatment, not after a denial." onNavigate={onNavigate} />
    </SolPage>
  );
}

// ============================================================
// NOVA + X-RAY PAGE (modern)
// ============================================================

const NOVA_COLOR = "#34D399";

function XrayEconomics() {
  const [hoveredSegment, setHoveredSegment] = useState<number | null>(null);
  return (
    <div>
      <div style={{ background: "rgba(16,34,66,0.8)", border: "1px solid rgba(148,163,184,0.12)", borderRadius: "12px 12px 0 0", padding: "16px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", borderBottom: "2px solid #10B981" }}>
        <div><div style={{ fontSize: 16, fontWeight: 700, color: "#FFFFFF", letterSpacing: 0.3 }}>{"KEYTRUDA 25MG/ML 4ML SDV 2/PAC"}</div><div style={{ fontSize: 14, color: "#B8C8DA", marginTop: 2 }}>{"Sample oncology practice"}</div></div>
        <span style={{ fontFamily: MONO, fontSize: 13, fontWeight: 600, color: "#10B981", background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.25)", borderRadius: 6, padding: "4px 12px" }}>{"Onmark"}</span>
      </div>
      <div className="xray-grid" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1.4fr)", gap: 0, background: "rgba(16,34,66,0.5)", border: "1px solid rgba(148,163,184,0.12)", borderTop: "none", borderRadius: "0 0 12px 12px", overflow: "hidden" }}>
        <div style={{ padding: "24px", borderRight: "1px solid rgba(148,163,184,0.08)", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: "#B8C8DA", alignSelf: "flex-start", marginBottom: 16 }}>{"Net price breakdown"}</div>
          <div style={{ position: "relative", width: 220, height: 220, margin: "8px 0 20px" }}>
            <svg viewBox="0 0 200 200" style={{ width: "100%", height: "100%", overflow: "visible" }}>
              {(() => { const cxD = 100, cyD = 100, r = 80, r2 = 55, total = 12272; const segments = [{ value: 11320.98, color: "#1E3A5F" }, { value: 369.39, color: "#F59E0B" }, { value: 59.51, color: "#3B82F6" }, { value: 522.12, color: "#10B981" }]; let angle = -90; return segments.map((seg, i) => { const sweep = (seg.value / total) * 360; const startRad = (angle * Math.PI) / 180; const endRad = ((angle + sweep) * Math.PI) / 180; const largeArc = sweep > 180 ? 1 : 0; const x1o = cxD + r * Math.cos(startRad), y1o = cyD + r * Math.sin(startRad); const x2o = cxD + r * Math.cos(endRad), y2o = cyD + r * Math.sin(endRad); const x1i = cxD + r2 * Math.cos(endRad), y1i = cyD + r2 * Math.sin(endRad); const x2i = cxD + r2 * Math.cos(startRad), y2i = cyD + r2 * Math.sin(startRad); const d = `M ${x1o} ${y1o} A ${r} ${r} 0 ${largeArc} 1 ${x2o} ${y2o} L ${x1i} ${y1i} A ${r2} ${r2} 0 ${largeArc} 0 ${x2i} ${y2i} Z`; const isHovered = hoveredSegment === i; angle += sweep; return <path key={i} d={d} fill={seg.color} opacity={hoveredSegment !== null && !isHovered ? 0.4 : 1} style={{ transition: "opacity 0.2s ease, transform 0.2s ease", cursor: "pointer", transformOrigin: "100px 100px", transform: isHovered ? "scale(1.04)" : "scale(1)" }} onMouseEnter={() => setHoveredSegment(i)} onMouseLeave={() => setHoveredSegment(null)} />; }); })()}
            </svg>
            <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", textAlign: "center", pointerEvents: "none" }}>
              {hoveredSegment !== null ? (<><div style={{ fontSize: 12, color: ["#93A9C2", "#F59E0B", "#3B82F6", "#10B981"][hoveredSegment], fontFamily: MONO, fontWeight: 600 }}>{["Net Price", "Contract Discount", "Distributor Discount", "Rebates & Incentives"][hoveredSegment]}</div><div style={{ fontSize: 20, fontWeight: 700, color: "#FFFFFF", marginTop: 2 }}>{["$11,320.98", "-$369.39", "-$59.51", "-$522.12"][hoveredSegment]}</div><div style={{ fontSize: 12, color: "#B8C8DA" }}>{["92.25%", "3.01%", "0.48%", "4.25%"][hoveredSegment] + " of WAC"}</div></>) : (<><div style={{ fontSize: 12, color: "#B8C8DA", fontFamily: MONO }}>{"NET PRICE"}</div><div style={{ fontSize: 22, fontWeight: 700, color: "#FFFFFF", marginTop: 2 }}>{"$11,320.98"}</div><div style={{ fontSize: 12, color: "#B8C8DA" }}>{"per unit"}</div></>)}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%" }}>
            {[{ color: "#1E3A5F", label: "WAC (base)", value: "$12,272" }, { color: "#F59E0B", label: "Contract discount", value: "-$369.39" }, { color: "#3B82F6", label: "Distributor discount", value: "-$59.51" }, { color: "#10B981", label: "Rebates & incentives", value: "-$522.12" }].map((item, i) => (
              <div key={item.label} onMouseEnter={() => setHoveredSegment(i)} onMouseLeave={() => setHoveredSegment(null)} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", padding: "4px 6px", borderRadius: 6, background: hoveredSegment === i ? `${item.color}22` : "transparent" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}><div style={{ width: 10, height: 10, borderRadius: 2, background: item.color }} /><span style={{ fontSize: 15, color: "#D0DAE6" }}>{item.label}</span></div>
                <span style={{ fontSize: 15, fontWeight: 600, color: "#E2EAF2", fontFamily: MONO }}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={{ padding: "24px" }}>
          <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: "#B8C8DA", marginBottom: 16 }}>{"Price waterfall: cost walk to net price"}</div>
          {[
            { k: "WAC price", s: "Wholesale acquisition cost, the starting point", v: "$12,272", p: "", neg: false },
            { k: "Contract price", s: "GPO / McKesson negotiated price", v: "$11,902.61", p: "3.01%", neg: false },
            { k: "Distributor discount", s: "Invoice markdown applied at distribution", v: "-$59.51", p: "0.50%", neg: true },
            { k: "Invoice price", s: "As billed on invoice", v: "$11,843.10", p: "", neg: false },
            { k: "Distributor rebate", s: "Annual rebate value", v: "-$171.72", p: "1.45%", neg: true },
            { k: "GPO rebate / value", s: "Quarterly rebate distribution", v: "-$350.39", p: "2.94%", neg: true },
          ].map((row, i) => (
            <div key={row.k} className="bolt-anim" style={{ padding: "11px 14px", background: i % 2 ? "rgba(16,34,66,0.4)" : "rgba(16,34,66,0.6)", border: "1px solid rgba(148,163,184,0.08)", borderTop: i ? "none" : undefined, borderRadius: i === 0 ? "8px 8px 0 0" : 0, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, animation: `boltIn 0.35s ease-out ${i * 0.08}s both` }}>
              <div><div style={{ fontSize: 15.5, fontWeight: 600, color: "#FFFFFF" }}>{row.k}</div><div style={{ fontSize: 13, color: "#B8C8DA", marginTop: 2 }}>{row.s}</div></div>
              <div style={{ textAlign: "right" }}><span style={{ fontSize: 15.5, fontWeight: 700, color: row.neg ? "#F87171" : "#FFFFFF", fontFamily: MONO }}>{row.v}</span>{row.p && <div style={{ fontSize: 12.5, color: "#B8C8DA", fontFamily: MONO }}>{row.p}</div>}</div>
            </div>
          ))}
          <div style={{ padding: "13px 14px", background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.3)", borderRadius: "0 0 8px 8px", marginTop: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}><span style={{ fontSize: 15.5, fontWeight: 700, color: "#10B981" }}>{"NET PRICE / UNIT"}</span><span style={{ fontSize: 22, fontWeight: 700, color: "#10B981", fontFamily: MONO }}>{"$11,320.98"}</span></div>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", gap: 12, marginTop: 12 }}>
        {[{ label: "Net price / unit", value: "$11,320.98", sub: "After all discounts & rebates", hi: false }, { label: "Reimbursement / unit", value: "$11,945.20", sub: "ASP benchmark", hi: false }, { label: "Net cost recovery", value: "$624.22", sub: "Reimbursement minus net price", hi: true }, { label: "Effective discount vs WAC", value: "7.75%", sub: "Combined discount rate", hi: false }].map((kpi) => (
          <div key={kpi.label} style={{ background: kpi.hi ? "rgba(16,185,129,0.1)" : "rgba(16,34,66,0.6)", border: `1px solid ${kpi.hi ? "rgba(16,185,129,0.3)" : "rgba(148,163,184,0.12)"}`, borderRadius: 10, padding: "16px 18px" }}>
            <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: 1.2, textTransform: "uppercase", color: kpi.hi ? "#10B981" : "#B8C8DA", marginBottom: 8 }}>{kpi.label}</div>
            <div style={{ fontSize: 26, fontWeight: 700, color: kpi.hi ? "#10B981" : "#FFFFFF", fontFamily: MONO, lineHeight: 1 }}>{kpi.value}</div>
            <div style={{ fontSize: 13.5, color: "#B8C8DA", marginTop: 6 }}>{kpi.sub}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function NovaXrayPage({ onNavigate }: { onNavigate: Navigate }) {
  const sections = [{ id: "nx-two", label: "Two apps" }, { id: "nx-see", label: "See it" }, { id: "nx-road", label: "Roadmap" }, { id: "nx-platform", label: "Platform" }];
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.3);
  return (
    <SolPage id="novaxray-page">
      <SolHero eyebrow="Solutions · Pricing intelligence" name="Nova + X-Ray" status="Pilot" statusColor="#A78BFA" color={NOVA_COLOR}
        line1="Two applications, one shared view of drug economics."
        line2="X-Ray shows practices the full cost walk from WAC to net price and net cost recovery. Nova turns the same foundation into internal pricing intelligence for analysts and field teams."
        tiles={[{ head: "X-Ray", label: "Customer-facing transparency", sub: "WAC to net price, drug by drug" }, { head: "Nova 2.0", label: "Internal pricing engine", sub: "Replaces the Excel pricing model" }, { head: "One foundation", label: "Shared economics layer", sub: "Both built on the same data" }]}
        sections={sections} />
      <SolSection id="nx-two" num="01" label="Two apps" title="Built once, used two ways" sub="X-Ray and Nova share one economics layer, so customers and analysts see the same numbers." icon="layers" color={NOVA_COLOR}>
        <div ref={ref}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 380px), 1fr))", gap: 12 }}>
            {novaXrayProjects.map((p, i) => (
              <div key={p.id} className="bolt-anim" style={{ borderRadius: 14, padding: "20px 22px", background: `linear-gradient(165deg, ${p.color}16, rgba(16,34,66,0.7) 55%)`, border: `1px solid ${p.color}55`, borderTop: `3px solid ${p.color}`, ...(inView ? { animation: `boltRise 0.55s cubic-bezier(.2,.7,.2,1) ${i * 0.15}s both` } : { opacity: 0 }) }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                  <h3 style={{ margin: 0, fontSize: 21, color: "#FFFFFF" }}>{p.name}</h3>
                  <span style={{ fontFamily: MONO, fontSize: 11.5, fontWeight: 600, color: "#A78BFA", border: "1px solid rgba(167,139,250,0.45)", borderRadius: 4, padding: "2px 7px" }}>{p.status}</span>
                </div>
                <p style={{ margin: "4px 0 12px", fontSize: 14.5, fontWeight: 600, color: p.color }}>{p.id === "nova" ? "Internal pricing intelligence engine" : p.tagline}</p>
                <p style={{ margin: "0 0 14px", fontSize: 15, color: "#D0DAE6", lineHeight: 1.55 }}>{p.description}</p>
                <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 7 }}>
                  {p.capabilities.map((c) => <li key={c} style={{ display: "flex", gap: 9, fontSize: 14.5, color: "#E2EAF2", lineHeight: 1.45 }}><svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" style={{ flexShrink: 0, marginTop: 3 }}><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke={p.color} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /></svg>{c}</li>)}
                </ul>
                <p style={{ margin: "14px 0 0", padding: "10px 12px", borderRadius: 8, background: `${p.color}12`, fontSize: 14.5, color: "#E2EAF2", lineHeight: 1.5 }}>{p.impact}</p>
              </div>
            ))}
          </div>
          <div className="bolt-anim" style={{ marginTop: 12, borderRadius: 12, padding: "12px 18px", display: "flex", alignItems: "center", justifyContent: "center", gap: 12, background: "rgba(16,185,129,0.08)", border: "1px dashed rgba(52,211,153,0.5)", ...(inView ? { animation: "boltIn 0.5s ease-out 0.5s both" } : { opacity: 0 }) }}>
            <BoltGlyphIcon kind="db" size={20} color={NOVA_COLOR} />
            <span style={{ fontSize: 15.5, fontWeight: 600, color: "#E2EAF2" }}>{"Shared economics layer: pricing, rebates and account data"}</span>
          </div>
        </div>
      </SolSection>
      <SolSection id="nx-see" num="02" label="See it" title="The full cost walk for one drug" sub="X-Ray proof of concept: drug economics for a single account. Hover the chart to explore each component." icon="chart" color={NOVA_COLOR}>
        <XrayEconomics />
      </SolSection>
      <SolSection id="nx-road" num="03" label="Roadmap" title="From bid comparison to pricing strategist" sub="Four phases, each building on the data foundation the last one laid." icon="trend" color={NOVA_COLOR}>
        <SolTabs color={NOVA_COLOR} items={phases.map((ph) => ({ name: ph.label + " · " + ph.title, color: ph.color, status: ph.status, statusColor: ph.statusColor, description: ph.summary, highlights: ph.highlights }))} />
      </SolSection>
      <SolSection id="nx-platform" num="04" label="Platform" title="On Bolt PaaS" sub="Both apps draw on the same intelligence services and governed data domains." icon="link" color={NOVA_COLOR}>
        <SolPlatform color={NOVA_COLOR} intelligence={novaXrayIntelligence.map((l) => l.title)} data={novaXrayData.map((d) => d.title)} onNavigate={onNavigate} />
      </SolSection>
      <SolFooter strong="Pricing transparency for practices, pricing intelligence for McKesson." text="One foundation, two audiences." onNavigate={onNavigate} />
    </SolPage>
  );
}

// ============================================================
// MERIDIAN PAGE (modern)
// ============================================================

const MERIDIAN_COLOR = "#A78BFA";

const meridianBeforeAfter = [
  { dimension: "Market analysis", before: "Months of manual analysis per market", after: "AI-generated, 14-section board report in about 30 seconds" },
  { dimension: "Coverage", before: "A handful of markets studied at a time", after: "~2,500 ZIP codes scored on four domains" },
  { dimension: "Acquisition diligence", before: "Weeks of business-development legwork before an LOI", after: "Acquire / Investigate / Pass recommendation from target locations" },
  { dimension: "Questions", before: "Ad hoc data requests to analysts", after: "Ask Meridian in plain English for a sourced answer" },
];

const meridianZips = [
  { name: "ZIP A", scores: [88, 72, 40, 64] },
  { name: "ZIP B", scores: [62, 90, 70, 48] },
  { name: "ZIP C", scores: [75, 55, 85, 80] },
  { name: "ZIP D", scores: [50, 68, 60, 92] },
];

function MeridianScoreDemo() {
  const [w, setW] = useState([35, 30, 20, 15]);
  const total = w.reduce((a, b) => a + b, 0) || 1;
  const scored = meridianZips.map((z) => ({ ...z, score: Math.round(z.scores.reduce((s, v, i) => s + v * w[i], 0) / total) })).sort((a, b) => b.score - a.score);
  const order = meridianZips.map((z) => scored.findIndex((s) => s.name === z.name));
  const ROW = 52;
  return (
    <Card style={{ padding: "clamp(16px, 2.5vw, 24px)" }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", marginBottom: 16 }}>
        <h3 style={{ margin: 0, fontSize: 20, color: "#FFFFFF" }}>Tune the scoring model</h3>
        <span style={{ fontSize: 13, fontWeight: 600, letterSpacing: 0.8, textTransform: "uppercase", color: "#93C5FD", border: "1px solid rgba(147,197,253,0.4)", borderRadius: 5, padding: "2px 8px" }}>{"Illustrative ZIPs"}</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))", gap: 24 }}>
        <div style={{ display: "grid", gap: 14 }}>
          {meridianScoring.map((s, i) => (
            <label key={s.domain} style={{ display: "block" }}>
              <span style={{ display: "flex", justifyContent: "space-between", fontSize: 15, fontWeight: 600, color: "#FFFFFF" }}><span>{s.domain}</span><span style={{ fontFamily: MONO, color: s.color }}>{Math.round((w[i] / total) * 100) + "%"}</span></span>
              <span style={{ display: "block", fontSize: 13, color: "#B8C8DA", margin: "2px 0 6px" }}>{s.direction}</span>
              <input type="range" min={0} max={60} value={w[i]} onChange={(e) => { const v = Number(e.target.value); setW((cur) => cur.map((x, k) => (k === i ? v : x))); }} aria-label={`${s.domain} weight`} style={{ width: "100%", accentColor: s.color }} />
            </label>
          ))}
          <BoltButton onClick={() => setW([35, 30, 20, 15])} style={{ background: "transparent", justifySelf: "start", padding: "6px 12px", minHeight: 36 }}><span>Reset to default weights</span></BoltButton>
        </div>
        <div>
          <p style={{ margin: "0 0 10px", fontFamily: MONO, fontSize: 12.5, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: "#B8C8DA" }}>{"Composite ranking"}</p>
          <div style={{ position: "relative", height: meridianZips.length * ROW }}>
            {meridianZips.map((z, i) => {
              const s = scored[order[i]];
              const tier = order[i] === 0 ? "Tier 1" : order[i] === 1 ? "Tier 2" : "Tier 3";
              return (
                <div key={z.name} className="bolt-anim" style={{ position: "absolute", left: 0, right: 0, top: order[i] * ROW, height: ROW - 8, transition: "top 0.5s cubic-bezier(.2,.7,.2,1)", display: "grid", gridTemplateColumns: "28px 64px minmax(0, 1fr) 46px 64px", alignItems: "center", gap: 10, padding: "0 12px", borderRadius: 10, background: order[i] === 0 ? `${MERIDIAN_COLOR}22` : "rgba(16,34,66,0.6)", border: `1px solid ${order[i] === 0 ? MERIDIAN_COLOR : "rgba(184,200,218,0.18)"}` }}>
                  <span style={{ fontFamily: MONO, fontSize: 13, color: "#B8C8DA" }}>{"#" + (order[i] + 1)}</span>
                  <span style={{ fontSize: 15, fontWeight: 700, color: "#FFFFFF" }}>{z.name}</span>
                  <span style={{ height: 10, borderRadius: 4, background: "rgba(184,200,218,0.1)", overflow: "hidden" }}><span style={{ display: "block", height: "100%", width: `${s.score}%`, background: MERIDIAN_COLOR, transition: "width 0.4s ease" }} /></span>
                  <span style={{ fontFamily: MONO, fontSize: 15, fontWeight: 700, color: "#FFFFFF", textAlign: "right" }}>{s.score}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: order[i] === 0 ? MERIDIAN_COLOR : "#B8C8DA", textAlign: "right" }}>{tier}</span>
                </div>
              );
            })}
          </div>
          <p style={{ margin: "8px 0 0", fontSize: 13.5, color: "#B8C8DA", lineHeight: 1.5 }}>{"Shift the weights and the ranking re-sorts. In Meridian, weights are configurable, scenarios can be saved and compared, and tiers are recalibrated quarterly."}</p>
        </div>
      </div>
    </Card>
  );
}

function MeridianPage({ onNavigate }: { onNavigate: Navigate }) {
  const sections = [{ id: "me-why", label: "Why" }, { id: "me-score", label: "Scoring" }, { id: "me-modules", label: "Modules" }, { id: "me-under", label: "Under the hood" }, { id: "me-trust", label: "Trust" }];
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.2);
  return (
    <SolPage id="meridian-page">
      <SolHero eyebrow="Solutions · Oncology expansion intelligence" name="Meridian" status="Live" statusColor="#10B981" color={MERIDIAN_COLOR}
        line1="Months of market analysis, turned into a 30-second board report."
        line2="Meridian scores ZIP codes across six southeastern states to find the best places to expand oncology services, assess acquisitions and model consolidation."
        tiles={[{ head: "~2,500", label: "ZIP codes scored", sub: "Across 6 southeastern states" }, { head: "4,500+", label: "Oncology providers", sub: "Loaded from the national registry" }, { head: "~30 sec", label: "AI market report", sub: "14 sections, fully sourced" }]}
        sections={sections} />
      <SolSection id="me-why" num="01" label="Why" title="Expansion decisions, made in days instead of months" sub="Where to open, acquire or consolidate used to take months of manual analysis." icon="target" color={MERIDIAN_COLOR}>
        <SolSplit rows={meridianBeforeAfter} color={MERIDIAN_COLOR} todayTitle="Manual market analysis" newTitle="Scored, explainable market intelligence" newLabel="With Meridian" label="Divider between manual market analysis and Meridian" />
      </SolSection>
      <SolSection id="me-score" num="02" label="Scoring" title="Every ZIP code, scored on four domains" sub="Demand, access, competition and financial viability combine into one composite score." icon="chart" color={MERIDIAN_COLOR}>
        <MeridianScoreDemo />
      </SolSection>
      <SolSection id="me-modules" num="03" label="Modules" title="Seven modules, one decision surface" sub="From the market map to AI-generated reports." icon="app" color={MERIDIAN_COLOR}>
        <SolTabs color={MERIDIAN_COLOR} items={meridianPages.map((p) => ({ name: p.name, color: p.color, description: p.description, highlights: p.highlights }))} />
      </SolSection>
      <SolSection id="me-under" num="04" label="Under the hood" title="Spatial analysis, real drive times and AI" sub="Public data sources refreshed on a schedule, combined with routing, scoring and generation engines." icon="layers" color={MERIDIAN_COLOR}>
        <div ref={ref}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 230px), 1fr))", gap: 12 }}>
            {meridianIntelligence.map((l, i) => (
              <div key={l.id} className="bolt-anim" style={{ borderRadius: 12, padding: "16px 18px", background: "rgba(16,34,66,0.6)", border: `1px solid ${l.color}55`, borderTop: `3px solid ${l.color}`, ...(inView ? { animation: `boltRise 0.5s cubic-bezier(.2,.7,.2,1) ${i * 0.1}s both` } : { opacity: 0 }) }}>
                <p style={{ margin: 0, fontSize: 16.5, fontWeight: 700, color: "#FFFFFF" }}>{l.title}</p>
                <p style={{ margin: "2px 0 10px", fontFamily: MONO, fontSize: 12.5, color: "#B8C8DA" }}>{l.subtitle}</p>
                <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 6 }}>{l.capabilities.map((c) => <li key={c} style={{ display: "flex", gap: 8, fontSize: 14, color: "#E2EAF2", lineHeight: 1.45 }}><span aria-hidden="true" style={{ width: 6, height: 6, borderRadius: "50%", background: l.color, marginTop: 7, flexShrink: 0 }} />{c}</li>)}</ul>
              </div>
            ))}
          </div>
          <p style={{ margin: "20px 0 10px", fontFamily: MONO, fontSize: 12.5, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: "#B8C8DA" }}>{"Data sources"}</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {meridianData.map((d, i) => (
              <span key={d.id} className="bolt-anim" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 14, color: "#E2EAF2", background: `${d.color}14`, border: `1px solid ${d.color}55`, borderRadius: 999, padding: "6px 12px", ...(inView ? { animation: `boltPop 0.35s ease-out ${0.5 + i * 0.07}s both` } : { opacity: 0 }) }}>
                <span aria-hidden="true" style={{ width: 7, height: 7, borderRadius: "50%", background: d.color }} />{d.title}<span style={{ fontFamily: MONO, fontSize: 11.5, color: "#B8C8DA" }}>{d.refresh}</span>
              </span>
            ))}
          </div>
        </div>
      </SolSection>
      <SolSection id="me-trust" num="05" label="Trust" title="Built for sensitive healthcare data" sub="Claims data and provider information are handled under strict controls." icon="shield" color={MERIDIAN_COLOR}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: 12 }}>
          {["Row-level security on all 23 tables with org-scoped isolation", "HIPAA Safe Harbor enforcement (k ≥ 5 anonymity threshold)", "4-tier data classification (Restricted / Confidential / Internal / Public)", "CMS Data Use Agreement compliance for claims data", "Invite-only access with signups disabled", "Audit logging on claims access, exports and scenario changes"].map((item) => (
            <div key={item} style={{ display: "flex", gap: 10, alignItems: "flex-start", borderRadius: 12, padding: "14px 16px", background: "rgba(16,34,66,0.6)", border: "1px solid rgba(167,139,250,0.3)" }}>
              <BoltGlyphIcon kind="shield" size={18} color={MERIDIAN_COLOR} /><span style={{ fontSize: 15, color: "#E2EAF2", lineHeight: 1.45 }}>{item}</span>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 16 }}><SolPlatform color={MERIDIAN_COLOR} intelligence={["Claude API (Sonnet)", "Spatial analysis", "Routing engine", "Scoring models"]} data={[]} onNavigate={onNavigate} /></div>
      </SolSection>
      <SolFooter strong="Expansion strategy, grounded in data." text="Where demand, access, competition and economics meet." onNavigate={onNavigate} />
    </SolPage>
  );
}

// ============================================================
// PRACTICEEDGE PAGE (modern; formerly Skynet)
// ============================================================

const PIQ_COLOR = "#F87171";

const piqQuestions: { q: string; a: string; rows: { k: string; v: string; pct: number }[] }[] = [
  { q: "What are my top 5 drugs by NCR?", a: "Top 5 drugs by net cost recovery this quarter", rows: [{ k: "Keytruda", v: "$41.2K", pct: 100 }, { k: "Darzalex IV", v: "$28.7K", pct: 70 }, { k: "Opdivo", v: "$19.4K", pct: 47 }, { k: "Imfinzi", v: "$11.8K", pct: 29 }, { k: "Injectafer", v: "$9.6K", pct: 23 }] },
  { q: "Compare Q3 vs Q4 biosimilar adoption", a: "Biosimilar adoption by quarter", rows: [{ k: "Q3", v: "81%", pct: 81 }, { k: "Q4", v: "88%", pct: 88 }, { k: "Target", v: "95%", pct: 95 }] },
  { q: "Which providers have the highest waste?", a: "Non-billable waste by provider, this quarter", rows: [{ k: "Provider 1", v: "$6.1K", pct: 100 }, { k: "Provider 2", v: "$4.3K", pct: 70 }, { k: "Provider 3", v: "$2.9K", pct: 48 }] },
  { q: "Show GPO rebate trend by quarter", a: "Performance rebates by quarter", rows: [{ k: "Q1", v: "$198K", pct: 74 }, { k: "Q2", v: "$212K", pct: 79 }, { k: "Q3", v: "$231K", pct: 86 }, { k: "Q4", v: "$268K", pct: 100 }] },
];

function PiqAskDemo() {
  const [active, setActive] = useState<number | null>(null);
  const [typed, setTyped] = useState("");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (active === null) return;
    const q = piqQuestions[active].q;
    setReady(false);
    if (prefersReducedMotion()) { setTyped(q); setReady(true); return; }
    let i = 0;
    setTyped("");
    const id = window.setInterval(() => { i += 1; setTyped(q.slice(0, i)); if (i >= q.length) { window.clearInterval(id); window.setTimeout(() => setReady(true), 450); } }, 22);
    return () => window.clearInterval(id);
  }, [active]);
  const sel = active !== null ? piqQuestions[active] : null;
  return (
    <Card style={{ padding: "clamp(16px, 2.5vw, 24px)" }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", marginBottom: 14 }}>
        <h3 style={{ margin: 0, fontSize: 20, color: "#FFFFFF" }}>Ask anything</h3>
        <span style={{ fontSize: 13, fontWeight: 600, letterSpacing: 0.8, textTransform: "uppercase", color: "#93C5FD", border: "1px solid rgba(147,197,253,0.4)", borderRadius: 5, padding: "2px 8px" }}>{"Illustrative answers"}</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px", background: "#071226", border: `1px solid ${PIQ_COLOR}55`, borderRadius: 10, minHeight: 50, fontFamily: MONO, fontSize: 14.5, color: "#FFFFFF" }}>
        <BoltGlyphIcon kind="target" size={18} color={PIQ_COLOR} />
        {sel ? typed : <span style={{ color: "#7F93AE" }}>{"Pick a question below to see it answered from live data"}</span>}
        {sel && !ready && <span className="bolt-anim" style={{ display: "inline-block", width: 8, height: "1.05em", background: PIQ_COLOR, animation: "boltBlink 1s steps(1) infinite" }} />}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "12px 0" }}>
        {piqQuestions.map((p, i) => <button key={p.q} type="button" onClick={() => setActive(i)} aria-pressed={active === i} style={{ fontFamily: "inherit", fontSize: 14, color: active === i ? "#FFFFFF" : PIQ_COLOR, background: active === i ? `${PIQ_COLOR}2A` : `${PIQ_COLOR}10`, border: `1px solid ${PIQ_COLOR}66`, borderRadius: 999, padding: "7px 14px", cursor: "pointer" }}>{p.q}</button>)}
      </div>
      <div aria-live="polite" style={{ minHeight: 150 }}>
        {sel && ready && (
          <div key={sel.q} className="bolt-anim" style={{ borderRadius: 12, padding: "16px 18px", background: "rgba(16,34,66,0.6)", border: "1px solid rgba(184,200,218,0.2)", animation: "boltIn 0.35s ease-out both" }}>
            <p style={{ margin: "0 0 4px", fontSize: 12.5, fontFamily: MONO, color: "#7F93AE" }}>{"Plain English → SQL → live data"}</p>
            <p style={{ margin: "0 0 12px", fontSize: 16, fontWeight: 700, color: "#FFFFFF" }}>{sel.a}</p>
            <div style={{ display: "grid", gap: 8 }}>
              {sel.rows.map((r, k) => (
                <div key={r.k} style={{ display: "grid", gridTemplateColumns: "120px minmax(0, 1fr) 64px", gap: 10, alignItems: "center", fontSize: 14 }}>
                  <span style={{ color: "#E2EAF2" }}>{r.k}</span>
                  <span style={{ height: 10, borderRadius: 4, background: "rgba(184,200,218,0.1)", overflow: "hidden" }}><span className="bolt-anim" style={{ display: "block", height: "100%", width: `${r.pct}%`, background: PIQ_COLOR, transformOrigin: "left center", animation: `boltGrowX 0.6s cubic-bezier(.2,.7,.2,1) ${k * 0.08}s both` }} /></span>
                  <span style={{ fontFamily: MONO, fontWeight: 700, color: "#FFFFFF", textAlign: "right" }}>{r.v}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

// EOT open card: the dashboard is drawn this much larger so its first scroll stop fills the 594px frame
const EOT_PRACTICE_ZOOM = 1.3;
function PracticeDashboard({ eot }: { eot?: "closed" | "open" } = {}) {
  const [activeSection, setActiveSection] = useState(0);
  const sec = skynetSections[activeSection];
  // EOT deck variant (light): the same screen with a 16px type floor, generic drug names and the app's own category colours,
  // darkened so each reads at 4.5:1 or better on its background. The open view is zoomed so its first stop fills the frame.
  // "closed" draws the top of the screen for the card preview; "open" adds the charts as a second scroll stop.
  if (eot) {
    const closed = eot === "closed";
    const INK = "#0B1A33", BLUE = "#005A8C", SUB = "#475569", LINE = "1px solid #E2E8F0";
    const KPI_HUES = ["#047857", "#B45309", "#1D4ED8", "#6D28D9"]; // revenue growth, GPO benefits, on-time deliveries, site visits
    const IV = "#1D4ED8", MID = "#047857", UP = "#047857", DOWN = "#B91C1C", GPO = "#B45309";
    const n = skynetSections.length;
    const tabKey = (ev: React.KeyboardEvent<HTMLButtonElement>, i: number) => {
      const j = ev.key === "ArrowRight" ? (i + 1) % n : ev.key === "ArrowLeft" ? (i - 1 + n) % n : ev.key === "Home" ? 0 : ev.key === "End" ? n - 1 : -1;
      if (j < 0) return;
      ev.preventDefault();
      setActiveSection(j);
      (ev.currentTarget.parentElement?.children[j] as HTMLElement | undefined)?.focus();
    };
    const overview = (
      <>
        <div data-eot-cut style={{ background: "#FFFFFF", border: LINE, borderRadius: "12px 12px 0 0", padding: closed ? "14px 18px" : "22px 24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
            <span style={{ fontSize: 20, lineHeight: "26px", fontWeight: 700, color: INK, whiteSpace: "nowrap" }}>{"Springfield Medical Center"}</span>
            <span style={{ fontFamily: MONO, fontSize: 16, lineHeight: "20px", fontWeight: 600, letterSpacing: 0.5, color: SUB, whiteSpace: "nowrap" }}>{"Sample practice · illustrative data"}</span>
          </div>
          <div style={{ fontSize: 16, lineHeight: "21px", color: SUB, marginTop: 3 }}>{"Q1 2026 · Powered by your McKesson partnership"}</div>
        </div>
        <div data-eot-cut style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))" }}>
          {skynetKPIs.map((kpi, i) => (
            <div key={kpi.label} style={{ background: "#FFFFFF", border: LINE, borderTop: "none", padding: closed ? "12px 12px" : "22px 24px" }}>
              <div style={{ fontSize: 16, lineHeight: "21px", fontWeight: 600, letterSpacing: 0.5, textTransform: "uppercase", color: SUB, minHeight: closed ? 42 : 21, marginBottom: closed ? 4 : 10 }}>{kpi.label}</div>
              <div data-eot-hue style={{ fontFamily: MONO, fontSize: 32, lineHeight: "36px", fontWeight: 700, color: KPI_HUES[i] ?? INK }}>{kpi.value}</div>
              <div style={{ fontSize: 16, lineHeight: "21px", color: SUB, marginTop: closed ? 2 : 6, whiteSpace: closed ? "nowrap" : undefined, letterSpacing: closed ? -0.2 : undefined }}>{kpi.sub}</div>
            </div>
          ))}
        </div>
        <div role="tablist" aria-label="Dashboard sections" data-eot-cut style={{ display: "grid", gridTemplateColumns: `repeat(${closed ? 4 : n}, minmax(0, 1fr))`, background: "#FFFFFF", border: LINE, borderTop: "none", borderRadius: "0 0 12px 12px", overflow: "hidden" }}>
          {skynetSections.map((s, i) => {
            const on = activeSection === i;
            return (
              <button key={s.id} type="button" role="tab" aria-selected={on} tabIndex={on ? 0 : -1} onClick={() => setActiveSection(i)} onKeyDown={(ev) => tabKey(ev, i)}
                style={{ fontFamily: "inherit", minHeight: closed ? 41 : 76, boxSizing: "border-box", padding: closed ? "8px 4px" : "15px 8px", background: on ? "rgba(0,90,140,0.1)" : "transparent", border: "none", borderBottom: `2px solid ${on ? BLUE : "transparent"}`, cursor: "pointer", fontSize: 16, lineHeight: "21px", fontWeight: on ? 700 : 500, color: on ? BLUE : SUB }}>{s.label}</button>
            );
          })}
        </div>
      </>
    );
    const summary = (
      <div role="tabpanel" data-eot-cut style={{ marginTop: 14, minHeight: closed ? undefined : 114, boxSizing: "border-box", background: "#F1F5F9", border: LINE, borderRadius: 12, padding: "18px 22px" }}>
        <p key={sec.id} className="bolt-anim" style={{ margin: 0, fontSize: 18, lineHeight: "26px", color: INK, animation: "eotFade 140ms ease-out both" }}><strong style={{ color: BLUE }}>{sec.label + ": "}</strong>{sec.description}</p>
      </div>
    );
    if (closed) return <div data-practice-eot="closed" style={{ background: "#F8FAFC", color: INK, padding: "12px 12px 0" }}>{overview}{summary}</div>;
    const stop: React.CSSProperties = { minHeight: `calc(var(--eot-stop-h, 0px) / ${EOT_PRACTICE_ZOOM})`, boxSizing: "border-box", padding: 8, display: "flex", flexDirection: "column", justifyContent: "center", scrollSnapAlign: "start" };
    const card: React.CSSProperties = { background: "#FFFFFF", border: LINE, borderRadius: 12, padding: "20px 24px", minWidth: 0 };
    const row: React.CSSProperties = { fontSize: 16, lineHeight: "21px" };
    return (
      <div data-practice-eot="open" style={{ background: "#F8FAFC", color: INK, zoom: EOT_PRACTICE_ZOOM }}>
        <section data-eot-stop="1" style={stop}>{overview}{summary}</section>
        <section data-eot-stop="2" style={stop}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
            <div style={card}>
              <div style={{ fontSize: 18, lineHeight: "24px", fontWeight: 700, color: INK }}>{"Top 10 drugs by spend"}</div>
              <div style={{ ...row, color: SUB, margin: "4px 0 14px" }}>{"Quarter spend and change vs prior quarter"}</div>
              <div style={{ display: "grid", gap: 9 }}>
                {skynetTopDrugs.map((d, i) => { const max = 542800; const val = Number(d.spend.replace(/[$,]/g, "")); return (
                  <div key={d.name} data-eot-drug style={{ ...row, display: "grid", gridTemplateColumns: "128px minmax(0, 1fr) 96px 62px", gap: 8, alignItems: "center" }}>
                    <span style={{ color: INK, fontWeight: 600, whiteSpace: "nowrap" }}>{"Drug " + String.fromCharCode(65 + i)}</span>
                    <span style={{ height: 8, borderRadius: 4, background: "#E2E8F0", overflow: "hidden" }}><span style={{ display: "block", height: "100%", width: `${(val / max) * 100}%`, background: d.type === "IV" ? IV : MID }} /></span>
                    <span style={{ fontFamily: MONO, color: INK, textAlign: "right" }}>{d.spend}</span>
                    <span data-eot-hue style={{ fontFamily: MONO, fontWeight: 700, color: d.change.startsWith("+") ? UP : DOWN, textAlign: "right" }}>{d.change}</span>
                  </div>
                ); })}
              </div>
              <div style={{ ...row, display: "flex", gap: 16, marginTop: 14, color: SUB }}><span><span style={{ display: "inline-block", width: 10, height: 10, borderRadius: 2, background: IV, marginRight: 6 }} />{"IV"}</span><span><span style={{ display: "inline-block", width: 10, height: 10, borderRadius: 2, background: MID, marginRight: 6 }} />{"MID"}</span></div>
            </div>
            <div style={card}>
              <div style={{ fontSize: 18, lineHeight: "24px", fontWeight: 700, color: INK }}>{"GPO savings overview"}</div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 12, margin: "8px 0 16px" }}><span data-eot-hue style={{ fontFamily: MONO, fontSize: 32, lineHeight: "36px", fontWeight: 700, color: GPO }}>{"$5.8M+"}</span><span style={{ ...row, color: SUB }}>{"Rebates and discounts"}</span></div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                {skynetGPO.map((g) => (<div key={g.category} style={{ background: "#FFFBEB", border: "1px solid #FDE68A", borderRadius: 10, padding: "14px 16px" }}><div style={{ ...row, fontWeight: 600, letterSpacing: 0.5, textTransform: "uppercase", color: SUB, marginBottom: 6 }}>{g.category}</div><div data-eot-hue style={{ fontFamily: MONO, fontSize: 20, lineHeight: "24px", fontWeight: 700, color: GPO }}>{g.value}</div><div style={{ ...row, color: SUB, marginTop: 5 }}>{"Prior: " + g.prior}</div></div>))}
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }
  return (
    <div>
      <div style={{ background: "rgba(16,34,66,0.75)", border: "1px solid rgba(148,163,184,0.15)", borderRadius: "12px 12px 0 0", padding: "16px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <div><div style={{ fontSize: 18, fontWeight: 700, color: "#FFFFFF" }}>{"Springfield Medical Center"}</div><div style={{ fontSize: 13, color: "#B8C8DA", marginTop: 2 }}>{"Q1 2026 · Powered by your McKesson partnership"}</div></div>
        <span style={{ fontSize: 12, color: "#B8C8DA", fontFamily: MONO }}>{"Sample practice · illustrative data"}</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))" }}>
        {skynetKPIs.map((kpi) => (<div key={kpi.label} style={{ background: "rgba(16,34,66,0.5)", border: "1px solid rgba(148,163,184,0.1)", padding: "18px 20px" }}><div style={{ fontSize: 12, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: "#B8C8DA", marginBottom: 8 }}>{kpi.label}</div><div style={{ fontSize: 28, fontWeight: 700, color: kpi.color, fontFamily: MONO, lineHeight: 1 }}>{kpi.value}</div><div style={{ fontSize: 13.5, color: "#B8C8DA", marginTop: 6 }}>{kpi.sub}</div></div>))}
      </div>
      <div role="tablist" style={{ display: "flex", flexWrap: "wrap", background: "rgba(16,34,66,0.4)", border: "1px solid rgba(148,163,184,0.12)", borderTop: "none", borderRadius: "0 0 12px 12px", overflow: "hidden" }}>
        {skynetSections.map((s, i) => (<button key={s.id} type="button" role="tab" aria-selected={activeSection === i} onClick={() => setActiveSection(i)} style={{ flex: "1 1 120px", fontFamily: "inherit", padding: "12px 8px", background: activeSection === i ? `${s.color}18` : "transparent", border: "none", borderBottom: `2px solid ${activeSection === i ? s.color : "transparent"}`, cursor: "pointer", fontSize: 13, fontWeight: activeSection === i ? 700 : 500, color: activeSection === i ? "#FFFFFF" : "#B8C8DA" }}>{s.label}</button>))}
      </div>
      <div role="tabpanel" key={sec.id} className="bolt-anim" style={{ margin: "12px 0 0", background: `${sec.color}10`, border: `1px solid ${sec.color}44`, borderRadius: 12, padding: "16px 20px", animation: "boltIn 0.3s ease-out both" }}>
        <p style={{ margin: 0, fontSize: 15.5, color: "#E2EAF2", lineHeight: 1.6 }}><strong style={{ color: sec.color }}>{sec.label + ": "}</strong>{sec.description}</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 420px), 1fr))", gap: 12, marginTop: 12 }}>
        <Card>
          <div style={{ fontSize: 16, fontWeight: 700, color: "#FFFFFF", marginBottom: 4 }}>{"Top 10 drugs by spend"}</div>
          <div style={{ fontSize: 13.5, color: "#B8C8DA", marginBottom: 12 }}>{"Quarter spend and change vs prior quarter"}</div>
          <div style={{ display: "grid", gap: 6 }}>
            {skynetTopDrugs.map((d, i) => { const max = 542800; const val = Number(d.spend.replace(/[$,]/g, "")); return (
              <div key={d.name} style={{ display: "grid", gridTemplateColumns: "100px minmax(0, 1fr) 76px 48px", gap: 8, alignItems: "center", fontSize: 13.5 }}>
                <span style={{ color: "#FFFFFF", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{d.name}</span>
                <span style={{ height: 8, borderRadius: 4, background: "rgba(184,200,218,0.1)", overflow: "hidden" }}><span className="bolt-anim" style={{ display: "block", height: "100%", width: `${(val / max) * 100}%`, background: d.type === "IV" ? "#3B82F6" : "#10B981", transformOrigin: "left center", animation: `boltGrowX 0.6s ease ${i * 0.05}s both` }} /></span>
                <span style={{ fontFamily: MONO, color: "#E2EAF2", textAlign: "right" }}>{d.spend}</span>
                <span style={{ fontFamily: MONO, fontWeight: 700, color: d.change.startsWith("+") ? "#34D399" : "#F87171", textAlign: "right" }}>{d.change}</span>
              </div>
            ); })}
          </div>
          <div style={{ display: "flex", gap: 14, marginTop: 10, fontSize: 12.5, color: "#B8C8DA" }}><span><span style={{ display: "inline-block", width: 10, height: 10, borderRadius: 2, background: "#3B82F6", marginRight: 6 }} />{"IV"}</span><span><span style={{ display: "inline-block", width: 10, height: 10, borderRadius: 2, background: "#10B981", marginRight: 6 }} />{"MID"}</span></div>
        </Card>
        <Card>
          <div style={{ fontSize: 16, fontWeight: 700, color: "#FFFFFF", marginBottom: 4 }}>{"GPO savings overview"}</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12, margin: "6px 0 14px" }}><span style={{ fontFamily: MONO, fontSize: 32, fontWeight: 700, color: "#F59E0B" }}>{"$5.8M+"}</span><span style={{ fontSize: 14.5, color: "#D0DAE6" }}>{"Rebates and discounts"}</span></div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {skynetGPO.map((g) => (<div key={g.category} style={{ background: "rgba(245,158,11,0.07)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: 10, padding: "12px 14px" }}><div style={{ fontSize: 12, fontWeight: 600, letterSpacing: 0.5, textTransform: "uppercase", color: "#B8C8DA", marginBottom: 6 }}>{g.category}</div><div style={{ fontFamily: MONO, fontSize: 19, fontWeight: 700, color: "#F59E0B", lineHeight: 1 }}>{g.value}</div><div style={{ fontSize: 12, color: "#B8C8DA", marginTop: 5 }}>{"Prior: " + g.prior}</div></div>))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function SkynetPage({ onNavigate }: { onNavigate: Navigate }) {
  const sections = [{ id: "pq-why", label: "Why" }, { id: "pq-see", label: "See it" }, { id: "pq-ask", label: "Ask" }, { id: "pq-platform", label: "Platform" }];
  return (
    <SolPage id="practiceiq-page">
      <SolHero eyebrow="Solutions · Dynamic QBR portal" name={PRACTICE_NAME} status="Pilot" statusColor="#A78BFA" color={PIQ_COLOR}
        line1="The quarterly business review, live instead of a static deck."
        line2="Brings data from six-plus sources into one interactive customer portal. Reps and practices explore any metric and ask questions in plain English, answered from live data."
        tiles={[{ head: "4–8 hrs → 15 min", label: "QBR prep per account", sub: "Review instead of build" }, { head: "6+", label: "Data sources unified", sub: "Purchases, GPO, MID, inventory, policy" }, { head: "Ask anything", label: "Plain English to SQL", sub: "Answers from live data" }]}
        sections={sections} />
      <SolSection id="pq-why" num="01" label="Why" title="From slide-building back to selling" sub="Every QBR used to mean hours of manual data gathering and PowerPoint assembly per account." icon="briefcase" color={PIQ_COLOR}>
        <SolSplit rows={skynetBeforeAfter} color={PIQ_COLOR} todayTitle="Static PowerPoint QBR" newTitle="A live, interactive customer portal" newLabel={"With " + PRACTICE_NAME} label={"Divider between the static QBR and " + PRACTICE_NAME} />
      </SolSection>
      <SolSection id="pq-see" num="02" label="See it" title="Eight sections, one partnership view" sub="Select a section to see what it covers. Sample practice and illustrative data." icon="chart" color={PIQ_COLOR}>
        <PracticeDashboard />
      </SolSection>
      <SolSection id="pq-ask" num="03" label="Ask" title="Ask the portal, not an analyst" sub="A plain-English question is converted to SQL, run against live data, and returned as an answer." icon="target" color={PIQ_COLOR}>
        <PiqAskDemo />
      </SolSection>
      <SolSection id="pq-platform" num="04" label="Platform" title="On Bolt PaaS" sub="Powered by Bolt intelligence services and data from across the partnership, including Titan." icon="link" color={PIQ_COLOR}>
        <SolPlatform color={PIQ_COLOR} intelligence={["AI Prompting Tools", "Machine Learning", "Agents"]} data={["Distribution Pricing & Rebates", "GPO Rebates", "MID Data", "Biosimilar Utilization", "Inventory Management", "Payer Policy Surveillance"]} extra={{ title: "Fed by", text: "Titan's payer policy intelligence powers the policy and market section of every review.", label: "Titan", target: "titan", linkColor: TITAN_COLOR }} onNavigate={onNavigate} />
      </SolSection>
      <SolFooter strong="Hundreds of rep hours a quarter, redirected from slide-building to selling." text={"With 200+ accounts on quarterly cycles, " + PRACTICE_NAME + " turns QBR prep from hours into minutes."} onNavigate={onNavigate} />
    </SolPage>
  );
}

// ============================================================
// RETENTIONIQ PAGE
// ============================================================

const RIQ_COLOR = "#F472B6";

const riqBeforeAfter = [
  { dimension: "Finding at-risk patients", before: "Someone runs reports and works lists by hand", after: "A daily worklist of patients slipping out of care" },
  { dimension: "Missed appointments", before: "Often no follow-up", after: "Flagged automatically against the expected treatment interval" },
  { dimension: "Why a patient is at risk", before: "Unclear without digging through records", after: "Each flag explained with its risk factors" },
  { dimension: "Outreach", before: "Calls tracked in notes or spreadsheets", after: "Call outcome and barrier logged in one place" },
  { dimension: "Oversight", before: "Little visibility into retention trends", after: "Trends, at-risk breakdowns and lost-to-follow-up by physician" },
];

const riqSteps: { title: string; sub: string; icon: BoltGlyph }[] = [
  { title: "Expected interval", sub: "Administrators set treatment intervals by disease and drug", icon: "sliders" },
  { title: "Compare visits", sub: "Actual visits checked against each patient's interval", icon: "repeat" },
  { title: "Flag and explain", sub: "Patients slipping out of care flagged, with the reasons why", icon: "eye" },
  { title: "Worklist", sub: "Coordinators work a daily queue of at-risk patients", icon: "list" },
  { title: "Reach out and log", sub: "Call the patient, record the outcome and any barrier", icon: "person" },
  { title: "Watch the trend", sub: "Retention and lost-to-follow-up tracked over time", icon: "chart" },
];

const riqFactors = ["Overdue for injection", "No next visit booked", "Missed last visit", "Lengthening interval"];
const riqPatientsSeed: { id: string; init: string; factor: number; overdue: number }[] = [
  { id: "RX-1042", init: "J.M.", factor: 0, overdue: 21 }, { id: "RX-1187", init: "A.T.", factor: 0, overdue: 16 }, { id: "RX-1203", init: "L.K.", factor: 0, overdue: 9 },
  { id: "RX-1311", init: "D.P.", factor: 1, overdue: 12 }, { id: "RX-1350", init: "S.R.", factor: 1, overdue: 7 },
  { id: "RX-1422", init: "M.B.", factor: 2, overdue: 14 }, { id: "RX-1478", init: "C.W.", factor: 2, overdue: 6 },
  { id: "RX-1519", init: "E.H.", factor: 3, overdue: 5 },
];

function RetentionDemo() {
  const [factor, setFactor] = useState<number | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const [outcome, setOutcome] = useState("Scheduled");
  const [barrier, setBarrier] = useState("Transportation");
  const [toast, setToast] = useState<string | null>(null);
  const remaining = riqPatientsSeed.filter((p) => !done.includes(p.id));
  const list = remaining.filter((p) => factor === null || p.factor === factor).sort((a, b) => b.overdue - a.overdue);
  const current = remaining.find((p) => p.id === open) || null;
  const saveNext = () => {
    if (!current) return;
    const nextList = list.filter((p) => p.id !== current.id);
    setDone((d) => [...d, current.id]);
    setToast(`${current.init} logged: ${outcome}${barrier !== "None" ? " · " + barrier : ""}`);
    window.setTimeout(() => setToast(null), 2200);
    setOpen(nextList.length ? nextList[0].id : null);
    setOutcome("Scheduled"); setBarrier("Transportation");
  };
  const reset = () => { setFactor(null); setDone([]); setOpen(null); setToast(null); };
  const sel: React.CSSProperties = { fontFamily: "inherit", fontSize: 14, color: "#FFFFFF", background: "#071226", border: "1px solid rgba(184,200,218,0.35)", borderRadius: 8, padding: "8px 10px", width: "100%" };
  return (
    <Card style={{ padding: "clamp(16px, 2.5vw, 24px)" }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", marginBottom: 12 }}>
        <h3 style={{ margin: 0, fontSize: 20, color: "#FFFFFF" }}>A coordinator's morning</h3>
        <BoltButton onClick={reset} style={{ background: "transparent", padding: "6px 12px", minHeight: 36 }}><span>Reset</span></BoltButton>
      </div>
      <div role="note" style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", borderRadius: 8, background: "rgba(147,197,253,0.1)", border: "1px solid rgba(147,197,253,0.4)", fontSize: 13.5, fontWeight: 600, color: "#BFDBFE", marginBottom: 14 }}>
        <BoltGlyphIcon kind="shield" size={16} color="#93C5FD" />{"Illustrative: no real patient data. Initials and synthetic IDs only; risk factor names are examples."}
      </div>
      <p style={{ margin: "0 0 8px", fontFamily: MONO, fontSize: 12.5, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: "#B8C8DA" }}>{"1 · Pick a risk factor"}</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
        {riqFactors.map((f, i) => { const n = remaining.filter((p) => p.factor === i).length; const on = factor === i; return (
          <button key={f} type="button" aria-pressed={on} onClick={() => { setFactor(on ? null : i); setOpen(null); }} style={{ fontFamily: "inherit", display: "inline-flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 600, padding: "8px 12px", borderRadius: 9, cursor: "pointer", border: `1.5px solid ${on ? RIQ_COLOR : "rgba(184,200,218,0.3)"}`, background: on ? `${RIQ_COLOR}22` : "rgba(16,34,66,0.6)", color: "#FFFFFF" }}>
            {f}<span key={n} className="bolt-anim" style={{ fontFamily: MONO, fontSize: 13, fontWeight: 700, color: "#0B1A33", background: on ? RIQ_COLOR : "#B8C8DA", borderRadius: 999, padding: "1px 8px", animation: "boltPop 0.35s ease-out both" }}>{n}</span>
          </button>
        ); })}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))", gap: 14 }}>
        <div>
          <p style={{ margin: "0 0 8px", fontFamily: MONO, fontSize: 12.5, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: "#B8C8DA" }}>{"2 · Worklist · " + list.length + " at risk"}</p>
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 6 }}>
            {list.map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => setOpen(p.id)} aria-pressed={open === p.id} style={{ width: "100%", fontFamily: "inherit", display: "grid", gridTemplateColumns: "54px 76px minmax(0, 1fr) auto", gap: 8, alignItems: "center", textAlign: "left", padding: "9px 12px", borderRadius: 9, cursor: "pointer", border: `1px solid ${open === p.id ? RIQ_COLOR : "rgba(184,200,218,0.2)"}`, background: open === p.id ? `${RIQ_COLOR}1A` : "rgba(16,34,66,0.6)", color: "#FFFFFF", fontSize: 14 }}>
                  <span style={{ fontWeight: 700 }}>{p.init}</span>
                  <span style={{ fontFamily: MONO, fontSize: 12.5, color: "#B8C8DA" }}>{p.id}</span>
                  <span style={{ color: "#D0DAE6", fontSize: 13, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{riqFactors[p.factor]}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: p.overdue >= 14 ? "#F87171" : "#FBBF24", whiteSpace: "nowrap" }}>{p.overdue + "d overdue"}</span>
                </button>
              </li>
            ))}
            {list.length === 0 && <li style={{ fontSize: 15, color: "#34D399", fontWeight: 700, padding: "10px 4px" }}>{"Worklist clear for this factor."}</li>}
          </ul>
        </div>
        <div>
          <p style={{ margin: "0 0 8px", fontFamily: MONO, fontSize: 12.5, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: "#B8C8DA" }}>{"3 · Patient · log the call"}</p>
          {current ? (
            <div key={current.id} className="bolt-anim" style={{ borderRadius: 12, padding: "14px 16px", background: "rgba(16,34,66,0.7)", border: `1px solid ${RIQ_COLOR}66`, animation: "boltIn 0.3s ease-out both" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8 }}><span style={{ fontSize: 18, fontWeight: 700, color: "#FFFFFF" }}>{current.init}</span><span style={{ fontFamily: MONO, fontSize: 12.5, color: "#B8C8DA" }}>{current.id}</span></div>
              <p style={{ margin: "0 0 4px", fontSize: 13, fontWeight: 700, letterSpacing: 0.5, textTransform: "uppercase", color: RIQ_COLOR }}>{"Why flagged"}</p>
              <ul style={{ margin: "0 0 12px", paddingLeft: 18, fontSize: 14, color: "#E2EAF2", lineHeight: 1.6 }}>
                <li>{riqFactors[current.factor]}</li>
                <li>{current.overdue + " days past expected treatment interval"}</li>
              </ul>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 10 }}>
                <label style={{ fontSize: 12.5, color: "#B8C8DA" }}>{"Outcome"}<select value={outcome} onChange={(e) => setOutcome(e.target.value)} style={{ ...sel, marginTop: 4 }}>{["Scheduled", "No answer", "Left message", "Declined"].map((o) => <option key={o}>{o}</option>)}</select></label>
                <label style={{ fontSize: 12.5, color: "#B8C8DA" }}>{"Barrier"}<select value={barrier} onChange={(e) => setBarrier(e.target.value)} style={{ ...sel, marginTop: 4 }}>{["Transportation", "Cost", "Scheduling", "Health", "None"].map((o) => <option key={o}>{o}</option>)}</select></label>
              </div>
              <BoltButton onClick={saveNext} style={{ width: "100%", justifyContent: "center", background: RIQ_COLOR, color: "#0B1A33", borderColor: RIQ_COLOR }}><span>{"Save & Next"}</span><BoltIcon kind="arrow" /></BoltButton>
            </div>
          ) : (
            <div style={{ borderRadius: 12, padding: "16px", border: "1.5px dashed rgba(184,200,218,0.3)", fontSize: 14.5, color: "#7F93AE", minHeight: 120, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center" }}>{list.length ? "Open the most overdue patient to see why they were flagged." : "Pick another risk factor, or reset."}</div>
          )}
          <p aria-live="polite" style={{ margin: "10px 0 0", minHeight: 22, fontSize: 14, fontWeight: 700, color: "#34D399" }}>{toast}</p>
        </div>
      </div>
    </Card>
  );
}

function RetentionIQPage({ onNavigate }: { onNavigate: Navigate }) {
  const sections = [{ id: "rq-why", label: "Why" }, { id: "rq-how", label: "How" }, { id: "rq-try", label: "Try it" }, { id: "rq-who", label: "Who" }, { id: "rq-status", label: "Status" }];
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.25);
  return (
    <SolPage id="retentioniq-page">
      <SolHero eyebrow="Solutions · Patient retention" name="RetentionIQ" status="Building" statusColor="#F59E0B" color={RIQ_COLOR}
        line1="Find the patient who's slipping past their treatment window before they're lost to follow-up."
        line2="RetentionIQ finds patients falling behind on scheduled treatment, shows staff why each one is at risk, and helps them reach the patient and record what happened. Built first for retina practices; oncology is next."
        tiles={[{ head: "Retina first", label: "Oncology next", sub: "Scheduled-treatment specialties" }, { head: "Explained", label: "Every flag has a reason", sub: "Risk factors, not a black box" }, { head: "Customer-facing", label: "Used by practices directly", sub: "Coordinators and administrators" }]}
        sections={sections} />
      <SolSection id="rq-why" num="01" label="Why" title="Patients fall through the cracks quietly" sub="A missed appointment with no follow-up, or a visit that never gets booked, becomes a gap in care." icon="eye" color={RIQ_COLOR}>
        <SolSplit rows={riqBeforeAfter} color={RIQ_COLOR} todayTitle="Reports and manual lists" newTitle="A daily worklist with reasons" newLabel="With RetentionIQ" label="Divider between manual follow-up and RetentionIQ" />
      </SolSection>
      <SolSection id="rq-how" num="02" label="How" title="From expected interval to outreach" sub="Each patient's actual visits are compared with their expected treatment interval, refreshed nightly." icon="repeat" color={RIQ_COLOR}>
        <SolSteps color={RIQ_COLOR} steps={riqSteps} />
      </SolSection>
      <SolSection id="rq-try" num="03" label="Try it" title="Work the list, watch it shrink" sub="Pick a risk factor, open the most overdue patient, log the call and move to the next." icon="target" color={RIQ_COLOR}>
        <RetentionDemo />
      </SolSection>
      <SolSection id="rq-who" num="04" label="Who" title="Built for the people who keep patients in care" sub="Two roles, four features." icon="people" color={RIQ_COLOR}>
        <div ref={ref} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 380px), 1fr))", gap: 12 }}>
          {[{ role: "Care coordinators", text: "Work a daily list of at-risk patients, call them, and log outcomes.", feats: [{ n: "Worklist", d: "Daily queue with counts, filters, location scope and a risk badge on each patient" }, { n: "Patient detail", d: "Why they were flagged, visit and treatment history, do-not-call, call log and Save & Next" }] },
            { role: "Practice administrators", text: "Watch retention trends and set the expected treatment intervals.", feats: [{ n: "Admin overview", d: "Retention trends, at-risk breakdowns and lost-to-follow-up by physician; click a factor to filter the worklist" }, { n: "Admin config", d: "Expected intervals at global, disease and drug-code level, applied at the next nightly refresh" }] }].map((r, i) => (
            <div key={r.role} className="bolt-anim" style={{ borderRadius: 14, padding: "18px 20px", background: `linear-gradient(165deg, ${RIQ_COLOR}14, rgba(16,34,66,0.7) 55%)`, border: `1px solid ${RIQ_COLOR}55`, ...(inView ? { animation: `boltRise 0.55s cubic-bezier(.2,.7,.2,1) ${i * 0.15}s both` } : { opacity: 0 }) }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}><BoltGlyphIcon kind="person" size={20} color={RIQ_COLOR} /><h3 style={{ margin: 0, fontSize: 18, color: "#FFFFFF" }}>{r.role}</h3></div>
              <p style={{ margin: "6px 0 12px", fontSize: 15, color: "#D0DAE6" }}>{r.text}</p>
              {r.feats.map((f) => <div key={f.n} style={{ borderRadius: 10, padding: "10px 12px", background: "rgba(7,18,38,0.7)", border: "1px solid rgba(184,200,218,0.15)", marginBottom: 8 }}><p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#FFFFFF" }}>{f.n}</p><p style={{ margin: "2px 0 0", fontSize: 14, color: "#B8C8DA", lineHeight: 1.45 }}>{f.d}</p></div>)}
            </div>
          ))}
        </div>
      </SolSection>
      <SolSection id="rq-status" num="05" label="Status" title="Building on Bolt" sub="The screens are built; the connection to practice data is next." icon="trend" color={RIQ_COLOR}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 230px), 1fr))", gap: 12 }}>
          {[{ k: "Screens", v: "All four features built on the platform, running on sample data", c: "#34D399", s: "Built" }, { k: "Services", v: "Worklist and patient-detail services scaffolded", c: "#FBBF24", s: "In progress" }, { k: "Practice data feed", v: "Connection from the practice's system not yet built", c: "#93A9C2", s: "Next" }, { k: "Oncology", v: "Next specialty after retina", c: "#93A9C2", s: "Roadmap" }].map((x) => (
            <div key={x.k} style={{ borderRadius: 12, padding: "16px 18px", background: "rgba(16,34,66,0.6)", border: `1px solid ${x.c}55`, borderTop: `3px solid ${x.c}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}><p style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#FFFFFF" }}>{x.k}</p><span style={{ fontFamily: MONO, fontSize: 11.5, fontWeight: 600, color: x.c, border: `1px solid ${x.c}77`, borderRadius: 4, padding: "1px 6px" }}>{x.s}</span></div>
              <p style={{ margin: "6px 0 0", fontSize: 14.5, color: "#D0DAE6", lineHeight: 1.5 }}>{x.v}</p>
            </div>
          ))}
        </div>
        <p style={{ margin: "14px 0 0", fontSize: 14.5, color: "#B8C8DA", lineHeight: 1.6 }}>{"RetentionIQ handles identified patient data under HIPAA, so it inherits the platform's security, access and audit controls."}</p>
        <div style={{ marginTop: 16 }}><SolPlatform color={RIQ_COLOR} intelligence={["Bolt Product Ownership"]} data={[]} onNavigate={onNavigate} /></div>
      </SolSection>
      <SolFooter strong="Keeping patients in care." text="A missed treatment window is a care gap, so RetentionIQ leads with the patient." onNavigate={onNavigate} />
    </SolPage>
  );
}


// ============================================================
// ROADMAP + AI LITERACY PAGES (modern)
// ============================================================

const EVO_COLOR = "#818CF8";
const LEVELS_COLOR = "#C084FC";
const ROADMAP_COLOR = "#38BDF8";
const VALUE_COLOR = "#FACC15";

const litLabel = (c = "#B8C8DA"): React.CSSProperties => ({ margin: 0, fontFamily: MONO, fontSize: 12.5, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: c });
const litPanel = (c: string): React.CSSProperties => ({ borderRadius: 16, padding: "clamp(16px, 2.5vw, 26px)", background: `linear-gradient(160deg, ${c}1A, rgba(16,34,66,0.7) 55%)`, border: `1px solid ${c}55` });

function LitMark({ good, color }: { good: boolean; color: string }) {
  return (
    <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" style={{ flexShrink: 0, marginTop: 4 }}>
      {good ? <path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke={color} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M7 7l10 10M17 7 7 17" fill="none" stroke="#F87171" strokeWidth="2.4" strokeLinecap="round" />}
    </svg>
  );
}

function LitCallout({ color, title, children }: { color: string; title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginTop: 16, borderRadius: 12, padding: "16px 18px", borderLeft: `3px solid ${color}`, background: `${color}10`, border: `1px solid ${color}40`, borderLeftWidth: 3 }}>
      <p style={litLabel(color)}>{title}</p>
      <div style={{ margin: "6px 0 0", fontSize: 16, color: "#E2EAF2", lineHeight: 1.65 }}>{children}</div>
    </div>
  );
}

// ---------------- AI EVOLUTION ----------------

function EraExplorer() {
  const [idx, setIdx] = useState(eras.length - 1);
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.1);
  const era = eras[idx];
  const pct = (idx / (eras.length - 1)) * 100;
  return (
    <div>
      <div ref={ref} style={{ position: "relative" }}>
        <div aria-hidden="true" style={{ position: "absolute", left: "12.5%", right: "12.5%", top: 25, height: 3, borderRadius: 2, background: "rgba(184,200,218,0.18)" }}>
          <div className="bolt-anim" style={{ height: "100%", width: `${pct}%`, borderRadius: 2, background: `linear-gradient(90deg, ${eras[0].color}, ${era.color})`, transition: "width 0.5s cubic-bezier(.4,0,.2,1)", transformOrigin: "left", ...(inView ? { animation: "boltGrowX 0.9s ease-out both" } : { transform: "scaleX(0)" }) }} />
        </div>
        <div role="tablist" aria-label="AI eras" style={{ position: "relative", display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 6 }}>
          {eras.map((e, i) => {
            const on = i === idx;
            const past = i <= idx;
            return (
              <button key={e.id} type="button" role="tab" aria-selected={on} onClick={() => setIdx(i)} style={{ fontFamily: "inherit", background: "transparent", border: "none", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 6, padding: "4px 2px 8px", color: "#FFFFFF" }}>
                <span aria-hidden="true" style={{ height: 52, display: "flex", alignItems: "center" }}>
                  <span className="bolt-anim" style={{ width: on ? 42 : 30, height: on ? 42 : 30, borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", background: past ? e.color : "#0B1A33", border: `2px solid ${e.color}`, boxShadow: on ? `0 0 0 6px ${e.color}2E, 0 0 26px ${e.color}88` : "none", transition: "all 0.3s ease", fontFamily: MONO, fontSize: 13, fontWeight: 700, color: past ? "#0B1A33" : e.color, ...(inView ? { animation: `boltPop 0.5s ease-out ${0.2 + i * 0.15}s both` } : { opacity: 0 }) }}>{String(i + 1)}</span>
                </span>
                <span style={{ fontFamily: MONO, fontSize: 13, fontWeight: 600, color: e.color }}>{e.years}</span>
                <span style={{ fontSize: "clamp(13px, 1.5vw, 16px)", fontWeight: on ? 700 : 500, color: on ? "#FFFFFF" : "#B8C8DA", textAlign: "center", lineHeight: 1.25 }}>{e.title}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div role="tabpanel" key={era.id} className="bolt-anim" style={{ ...litPanel(era.color), marginTop: 12, animation: "boltIn 0.35s ease-out both" }}>
        <p style={litLabel(era.color)}>{era.tagline}</p>
        <p style={{ margin: "8px 0 18px", fontSize: 17, color: "#E2EAF2", lineHeight: 1.65, maxWidth: 900 }}>{era.summary}</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))", gap: 12 }}>
          {[{ t: "What it could do", items: era.capabilities, good: true }, { t: "What it couldn't do yet", items: era.limitations, good: false }].map((col) => (
            <div key={col.t} style={{ borderRadius: 12, padding: "14px 16px", background: "rgba(7,18,38,0.6)", border: "1px solid rgba(184,200,218,0.15)" }}>
              <p style={litLabel(col.good ? era.color : "#B8C8DA")}>{col.t}</p>
              <ul style={{ listStyle: "none", margin: "10px 0 0", padding: 0, display: "grid", gap: 8 }}>
                {col.items.map((it, k) => <li key={it} className="bolt-anim" style={{ display: "flex", gap: 9, fontSize: 15, color: "#E2EAF2", lineHeight: 1.45, animation: `boltIn 0.3s ease-out ${0.08 + k * 0.05}s both` }}><LitMark good={col.good} color={era.color} />{it}</li>)}
              </ul>
            </div>
          ))}
        </div>
        <p style={{ ...litLabel(), margin: "20px 0 8px" }}>{"Key milestones"}</p>
        <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 300px), 1fr))", gap: 6 }}>
          {era.milestones.map((m, k) => (
            <li key={m.date + m.event} className="bolt-anim" style={{ display: "flex", gap: 12, alignItems: "baseline", padding: "9px 12px", borderRadius: 9, background: m.highlight ? `${era.color}1C` : "rgba(7,18,38,0.35)", border: `1px solid ${m.highlight ? era.color + "66" : "rgba(184,200,218,0.1)"}`, animation: `boltIn 0.3s ease-out ${0.1 + k * 0.05}s both` }}>
              <span style={{ fontFamily: MONO, fontSize: 12.5, fontWeight: 600, color: era.color, minWidth: 68, whiteSpace: "nowrap" }}>{m.date}</span>
              <span style={{ fontSize: 15, color: m.highlight ? "#FFFFFF" : "#D0DAE6", fontWeight: m.highlight ? 600 : 400, lineHeight: 1.4 }}>{m.event}</span>
            </li>
          ))}
        </ol>
        <LitCallout color={era.color} title="What it meant for enterprise">{era.enterprise}</LitCallout>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginTop: 16 }}>
          <BoltButton disabled={idx === 0} onClick={() => setIdx(idx - 1)} style={{ background: "transparent", opacity: idx === 0 ? 0.4 : 1 }}><span>{"Previous era"}</span></BoltButton>
          <BoltButton disabled={idx === eras.length - 1} onClick={() => setIdx(idx + 1)} style={{ background: "transparent", opacity: idx === eras.length - 1 ? 0.4 : 1 }}><span>{"Next era"}</span><BoltIcon kind="arrow" /></BoltButton>
        </div>
      </div>
    </div>
  );
}

function EvoVelocity() {
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.1);
  const [sel, setSel] = useState(4);
  const max = 15;
  const d = velocityData[sel];
  return (
    <div ref={ref}>
      <div style={{ display: "grid", gap: 6 }}>
        {velocityData.map((v, i) => {
          const on = i === sel;
          return (
            <button key={v.era} type="button" aria-pressed={on} onClick={() => setSel(i)} onMouseEnter={() => setSel(i)} style={{ fontFamily: "inherit", textAlign: "left", cursor: "pointer", display: "grid", gridTemplateColumns: "minmax(110px, 200px) minmax(0, 1fr) 52px", gap: 12, alignItems: "center", padding: "8px 10px", borderRadius: 10, border: `1px solid ${on ? v.color : "transparent"}`, background: on ? `${v.color}14` : "transparent", color: "#FFFFFF", transition: "all 0.2s ease" }}>
              <span>
                <span style={{ display: "block", fontSize: 14.5, fontWeight: 600, color: v.projected ? "#B8C8DA" : "#FFFFFF", lineHeight: 1.25 }}>{v.era}</span>
                <span style={{ fontFamily: MONO, fontSize: 12, color: v.color }}>{v.period}</span>
              </span>
              <span style={{ position: "relative", height: 26, borderRadius: 6, background: "rgba(184,200,218,0.08)", overflow: "hidden" }}>
                <span className="bolt-anim" style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${(v.multiplier / max) * 100}%`, borderRadius: 6, background: v.projected ? `repeating-linear-gradient(45deg, ${v.color}CC 0 6px, ${v.color}55 6px 12px)` : `linear-gradient(90deg, ${v.color}77, ${v.color})`, boxShadow: on ? `0 0 18px ${v.color}88` : "none", transformOrigin: "left", ...(inView ? { animation: `boltGrowX 0.9s cubic-bezier(.2,.7,.2,1) ${0.1 + i * 0.12}s both` } : { transform: "scaleX(0)" }) }} />
              </span>
              <span style={{ fontFamily: MONO, fontSize: 17, fontWeight: 700, color: v.color, textAlign: "right" }}>{v.multiplier + "×"}</span>
            </button>
          );
        })}
      </div>
      <div key={sel} aria-live="polite" className="bolt-anim" style={{ marginTop: 10, borderRadius: 12, padding: "14px 16px", background: `${d.color}12`, border: `1px solid ${d.color}55`, animation: "boltIn 0.3s ease-out both" }}>
        <p style={{ margin: 0, fontSize: 16, color: "#E2EAF2", lineHeight: 1.6 }}>{d.description}</p>
        {d.source && <p style={{ margin: "6px 0 0", fontFamily: MONO, fontSize: 12.5, color: "#B8C8DA", lineHeight: 1.5 }}>{d.source}</p>}
      </div>
      <LitCallout color={EVO_COLOR} title="The urgency case">
        {"A team on multi-agent tooling ships roughly "}<strong style={{ color: "#FFFFFF" }}>{"7× the output"}</strong>{" of a team without AI assistance, against "}<strong style={{ color: "#FFFFFF" }}>{"1.25× with autocomplete alone"}</strong>{". The gap is not incremental. It is structural, and it compounds every sprint."}
      </LitCallout>
    </div>
  );
}

function EvoNumbers() {
  const [col, setCol] = useState(eras.length - 1);
  return (
    <div style={{ overflowX: "auto", borderRadius: 14, border: "1px solid rgba(184,200,218,0.18)", background: "rgba(16,34,66,0.55)" }}>
      <div style={{ minWidth: 640 }}>
        <div style={{ display: "grid", gridTemplateColumns: "190px repeat(4, minmax(0, 1fr))", padding: "12px 18px", borderBottom: "1px solid rgba(184,200,218,0.12)" }}>
          <span />
          {eras.map((e, i) => <button key={e.id} type="button" aria-pressed={col === i} onClick={() => setCol(i)} onMouseEnter={() => setCol(i)} style={{ fontFamily: MONO, fontSize: 13.5, fontWeight: 700, color: col === i ? e.color : "#B8C8DA", background: col === i ? `${e.color}1A` : "transparent", border: "none", borderRadius: 6, padding: "4px 0", cursor: "pointer" }}>{e.years}</button>)}
        </div>
        {stats.map((s, si) => (
          <div key={s.label} style={{ display: "grid", gridTemplateColumns: "190px repeat(4, minmax(0, 1fr))", padding: "12px 18px", borderBottom: si < stats.length - 1 ? "1px solid rgba(184,200,218,0.07)" : "none", alignItems: "center" }}>
            <span style={{ fontSize: 15, color: "#D0DAE6" }}>{s.label}</span>
            {s.values.map((v, vi) => <span key={vi} style={{ textAlign: "center", fontSize: col === vi ? 16.5 : 15, fontWeight: col === vi ? 700 : 400, color: col === vi ? eras[vi].color : "#E2EAF2", transition: "all 0.2s ease" }}>{v}</span>)}
          </div>
        ))}
      </div>
    </div>
  );
}

function EvoCompute() {
  const [active, setActive] = useState(0);
  const metrics = [
    { id: "tokens", label: "Tokens per watt", unit: "Relative throughput index (Nov 2022 = 1×)", source: "Sources: MLCommons MLPerf Inference benchmarks (2022–2025), Anthropic efficiency disclosures", color: "#8B5CF6", base: "Expected hardware gains", line: "Actual tokens per watt", moores: [{ x: 0, y: 1 }, { x: 12, y: 1.4 }, { x: 24, y: 2 }, { x: 36, y: 2.8 }, { x: 40, y: 3.2 }], ai: [{ x: 0, y: 1 }, { x: 8, y: 3 }, { x: 16, y: 8 }, { x: 24, y: 18 }, { x: 32, y: 35 }, { x: 40, y: 60 }], callout: "Tokens per watt has improved ~60× since 2022, driven by newer hardware, inference optimization and model distillation. Hardware improvements alone would have delivered ~3×." },
    { id: "flops", label: "Training compute", unit: "Relative FLOP index, log scale (Nov 2022 = 1×)", source: "Sources: Epoch AI Training Compute Database (2024), OpenAI scaling law papers, Anthropic model cards", color: "#F59E0B", base: "Moore’s Law expectation", line: "Frontier model training FLOP", moores: [{ x: 0, y: 1 }, { x: 12, y: 1.4 }, { x: 24, y: 2 }, { x: 36, y: 2.8 }, { x: 40, y: 3.2 }], ai: [{ x: 0, y: 1 }, { x: 6, y: 3 }, { x: 14, y: 10 }, { x: 22, y: 30 }, { x: 30, y: 80 }, { x: 40, y: 200 }], callout: "Training compute for frontier models has grown ~200× since GPT-3.5, doubling roughly every 6 months against every 24 months under Moore’s Law." },
  ];
  const m = metrics[active];
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.1);
  const W = 900, H = 280, P = { t: 40, r: 24, b: 40, l: 64 };
  const iw = W - P.l - P.r, ih = H - P.t - P.b;
  const ys = [...m.moores, ...m.ai].map((p) => p.y);
  const lo = Math.log10(Math.min(...ys) * 0.8), hi = Math.log10(Math.max(...ys) * 1.15);
  const cx = (x: number) => P.l + (x / 40) * iw;
  const cy = (y: number) => P.t + ih - ((Math.log10(y) - lo) / (hi - lo)) * ih;
  const path = (pts: { x: number; y: number }[]) => pts.map((p, i) => `${i ? "L" : "M"} ${cx(p.x).toFixed(1)} ${cy(p.y).toFixed(1)}`).join(" ");
  const area = path(m.ai) + ` L ${cx(40).toFixed(1)} ${(P.t + ih).toFixed(1)} L ${cx(0).toFixed(1)} ${(P.t + ih).toFixed(1)} Z`;
  const ticks = [1, 2, 3, 5, 10, 20, 50, 100, 200].filter((v) => v >= Math.min(...ys) * 0.7 && v <= Math.max(...ys) * 1.3);
  const xl = [{ x: 0, l: "Nov '22" }, { x: 10, l: "Sep '23" }, { x: 20, l: "Jul '24" }, { x: 30, l: "May '25" }, { x: 40, l: "Mar '26" }];
  const last = m.ai[m.ai.length - 1];
  return (
    <div ref={ref}>
      <div role="tablist" style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
        {metrics.map((mm, i) => <button key={mm.id} type="button" role="tab" aria-selected={active === i} onClick={() => setActive(i)} style={{ fontFamily: "inherit", fontSize: 15, fontWeight: 700, padding: "9px 14px", borderRadius: 9, cursor: "pointer", border: `1.5px solid ${active === i ? mm.color : "rgba(184,200,218,0.25)"}`, background: active === i ? `${mm.color}22` : "rgba(16,34,66,0.6)", color: "#FFFFFF" }}>{mm.label}</button>)}
      </div>
      <div style={{ ...litPanel(m.color), padding: "18px 18px 16px" }}>
        <p style={{ margin: "0 0 4px", fontFamily: MONO, fontSize: 12.5, color: "#B8C8DA" }}>{m.unit}</p>
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={m.callout} style={{ display: "block", overflow: "visible" }}>
          <defs><linearGradient id={`evo-area-${m.id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={m.color} stopOpacity="0.35" /><stop offset="100%" stopColor={m.color} stopOpacity="0" /></linearGradient></defs>
          {ticks.map((v) => <g key={v}><line x1={P.l} x2={W - P.r} y1={cy(v)} y2={cy(v)} stroke="rgba(184,200,218,0.1)" /><text x={P.l - 10} y={cy(v)} textAnchor="end" dominantBaseline="central" fontSize="12" fill="#B8C8DA" fontFamily="JetBrains Mono, monospace">{v + "×"}</text></g>)}
          {xl.map((l) => <text key={l.x} x={cx(l.x)} y={H - 10} textAnchor="middle" fontSize="12" fill="#B8C8DA" fontFamily="JetBrains Mono, monospace">{l.l}</text>)}
          <g key={m.id}>
            <path d={area} fill={`url(#evo-area-${m.id})`} className="bolt-anim" style={inView ? { animation: "boltIn 1s ease-out 0.6s both" } : { opacity: 0 }} />
            <path d={path(m.moores)} fill="none" stroke="#A8B8CC" strokeWidth="2" strokeDasharray="6 5" className="bolt-anim" style={inView ? { animation: "boltIn 0.6s ease-out both" } : { opacity: 0 }} />
            <path d={path(m.ai)} fill="none" stroke={m.color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" className="bolt-anim" style={inView ? { animation: "litDraw 1.4s cubic-bezier(.4,0,.2,1) both" } : { strokeDashoffset: 1 }} />
            {m.ai.map((p, i) => <circle key={i} cx={cx(p.x)} cy={cy(p.y)} r="5" fill="#0B1A33" stroke={m.color} strokeWidth="2.5" className="bolt-anim" style={{ transformBox: "fill-box", transformOrigin: "center", ...(inView ? { animation: `boltPop 0.4s ease-out ${0.2 + i * 0.22}s both` } : { opacity: 0 }) }} />)}
            <text x={cx(last.x) - 10} y={cy(last.y) - 14} textAnchor="end" fontSize="22" fontWeight="700" fill={m.color} fontFamily="JetBrains Mono, monospace" className="bolt-anim" style={inView ? { animation: "boltIn 0.5s ease-out 1.4s both" } : { opacity: 0 }}>{last.y + "×"}</text>
          </g>
          <line x1={P.l + 4} x2={P.l + 30} y1={14} y2={14} stroke="#A8B8CC" strokeWidth="2" strokeDasharray="6 5" />
          <text x={P.l + 38} y={18} fontSize="13" fill="#D0DAE6" fontFamily="DM Sans, sans-serif">{m.base}</text>
          <line x1={P.l + 250} x2={P.l + 276} y1={14} y2={14} stroke={m.color} strokeWidth="3" />
          <text x={P.l + 284} y={18} fontSize="13" fontWeight="600" fill={m.color} fontFamily="DM Sans, sans-serif">{m.line}</text>
        </svg>
        <p style={{ margin: "12px 0 0", fontSize: 16, color: "#E2EAF2", lineHeight: 1.6 }}>{m.callout}</p>
        <p style={{ margin: "6px 0 0", fontFamily: MONO, fontSize: 12, color: "#B8C8DA" }}>{m.source}</p>
      </div>
    </div>
  );
}

function TimelinePage({ onNavigate }: { onNavigate: Navigate }) {
  const sections = [{ id: "ev-eras", label: "Eras" }, { id: "ev-speed", label: "Velocity" }, { id: "ev-numbers", label: "Numbers" }, { id: "ev-compute", label: "Compute" }];
  return (
    <SolPage id="evolution-page">
      <SolHero eyebrow="AI Literacy · How we got here" name="The Evolution of AI" color={EVO_COLOR}
        line1="From a chat window to directing teams of AI agents in four years."
        line2="How AI moved from a curiosity to a production platform, era by era: what each generation could do, what it couldn't yet, and what it meant for enterprises like McKesson."
        tiles={[{ head: "4 eras", label: "Chat to orchestration", sub: "Nov 2022 to today" }, { head: "Structural", label: "The productivity gap", sub: "Teams on agentic tools pull ahead every sprint" }, { head: "Adoption", label: "Is the advantage now", sub: "Everyone has frontier models; speed of use differs" }]}
        sections={sections} />
      <SolSection id="ev-eras" num="01" label="Eras" title="Four eras, each faster than the last" sub="Pick an era, or step through them in order." icon="layers" color={EVO_COLOR}>
        <EraExplorer />
      </SolSection>
      <SolSection id="ev-speed" num="02" label="Velocity" title="Developer output, multiplied" sub="Output relative to a developer working without AI. Select a bar for the source behind it." icon="trend" color={EVO_COLOR}>
        <EvoVelocity />
      </SolSection>
      <SolSection id="ev-numbers" num="03" label="Numbers" title="The numbers tell the story" sub="Adoption, context, investment and jobs across the four eras." icon="chart" color={EVO_COLOR}>
        <EvoNumbers />
      </SolSection>
      <SolSection id="ev-compute" num="04" label="Compute" title="Outrunning Moore's Law" sub="AI efficiency and training compute have grown far faster than chip improvements alone would predict." icon="pulse" color={EVO_COLOR}>
        <EvoCompute />
      </SolSection>
      <SolFooter strong="The model is no longer the moat." text="How fast an organization puts AI to work is. The next step is knowing where each person stands." onNavigate={onNavigate} cta={{ label: "Knowledge Levels", target: "framework", color: LEVELS_COLOR }} />
    </SolPage>
  );
}

// ---------------- KNOWLEDGE LEVELS ----------------

function LevelLadder() {
  const [sel, setSel] = useState(1);
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.1);
  const L = levels[sel];
  return (
    <div>
      <div ref={ref} role="tablist" aria-label="Knowledge levels" style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: 8, alignItems: "end", minHeight: 240 }}>
        {levels.map((l, i) => {
          const on = i === sel;
          return (
            <button key={l.level} type="button" role="tab" aria-selected={on} onClick={() => setSel(i)} className="bolt-anim" style={{ fontFamily: "inherit", cursor: "pointer", height: 100 + i * 34, borderRadius: "12px 12px 6px 6px", border: `1.5px solid ${on ? l.color : l.color + "55"}`, background: on ? `linear-gradient(180deg, ${l.color}55, ${l.color}14)` : `linear-gradient(180deg, ${l.color}24, rgba(16,34,66,0.6))`, boxShadow: on ? `0 0 26px ${l.color}66` : "none", padding: "12px 10px", display: "flex", flexDirection: "column", textAlign: "left", color: "#FFFFFF", transformOrigin: "bottom", transition: "box-shadow 0.25s ease, background 0.25s ease, border-color 0.25s ease", ...(inView ? { animation: `litUp 0.6s cubic-bezier(.2,.7,.2,1) ${i * 0.12}s both` } : { opacity: 0 }) }}>
              <span style={{ fontFamily: MONO, fontSize: 12.5, fontWeight: 700, color: l.color }}>{"Level " + l.level}</span>
              <span style={{ fontSize: "clamp(13px, 1.6vw, 17px)", fontWeight: 700, lineHeight: 1.2, marginTop: 4 }}>{l.title}</span>
            </button>
          );
        })}
      </div>
      <div role="tabpanel" key={L.level} className="bolt-anim" style={{ ...litPanel(L.color), marginTop: 12, animation: "boltIn 0.35s ease-out both" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <p style={litLabel(L.color)}>{"Level " + L.level + " · " + L.subtitle}</p>
            <h3 style={{ margin: "4px 0 0", fontSize: 24, color: "#FFFFFF" }}>{L.title}</h3>
          </div>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 15, fontWeight: 600, color: L.color, background: `${L.color}18`, border: `1px solid ${L.color}55`, borderRadius: 999, padding: "6px 14px" }}><BoltGlyphIcon kind="target" size={16} color={L.color} />{L.analogy}</span>
        </div>
        <p style={{ margin: "12px 0 16px", fontSize: 17, color: "#E2EAF2", lineHeight: 1.65, maxWidth: 880 }}>{L.description}</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))", gap: 12 }}>
          <div style={{ borderRadius: 12, padding: "14px 16px", background: "rgba(7,18,38,0.6)", border: "1px solid rgba(184,200,218,0.15)" }}>
            <p style={litLabel(L.color)}>{"Expected competencies"}</p>
            <ul style={{ listStyle: "none", margin: "10px 0 0", padding: 0, display: "grid", gap: 8 }}>
              {L.competencies.map((c, k) => <li key={c} className="bolt-anim" style={{ display: "flex", gap: 9, fontSize: 15, color: "#E2EAF2", lineHeight: 1.45, animation: `boltIn 0.3s ease-out ${0.08 + k * 0.05}s both` }}><LitMark good color={L.color} />{c}</li>)}
            </ul>
          </div>
          <div style={{ borderRadius: 12, padding: "14px 16px", background: "rgba(7,18,38,0.6)", border: "1px solid rgba(184,200,218,0.15)" }}>
            <p style={litLabel(L.color)}>{"Interview prompts"}</p>
            <div style={{ display: "grid", gap: 8, marginTop: 10 }}>
              {L.interview.map((q, k) => (
                <div key={q.type} className="bolt-anim" style={{ borderRadius: 10, padding: "10px 12px", background: `${L.color}10`, border: `1px solid ${L.color}33`, animation: `boltIn 0.3s ease-out ${0.12 + k * 0.08}s both` }}>
                  <p style={{ margin: 0, fontFamily: MONO, fontSize: 12.5, fontWeight: 600, color: L.color }}>{q.type}</p>
                  <p style={{ margin: "3px 0 0", fontSize: 15, color: "#E2EAF2", lineHeight: 1.45 }}>{q.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function LevelSelfCheck() {
  const items = levels.map((l) => l.competencies.slice(0, 2));
  const [checked, setChecked] = useState<string[]>([]);
  let reached = 0;
  for (let i = 0; i < levels.length; i++) { if (items[i].some((c) => checked.includes(c))) reached = i + 1; else break; }
  const L = reached > 0 ? levels[reached - 1] : null;
  const next = reached < levels.length ? levels[reached] : null;
  const toggle = (c: string) => setChecked((cur) => cur.includes(c) ? cur.filter((x) => x !== c) : [...cur, c]);
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 380px), 1fr))", gap: 14, alignItems: "start" }}>
      <div style={{ display: "grid", gap: 10 }}>
        {levels.map((l, i) => (
          <fieldset key={l.level} style={{ margin: 0, borderRadius: 12, padding: "10px 14px 12px", border: `1px solid ${l.color}40`, background: "rgba(16,34,66,0.55)" }}>
            <legend style={{ padding: "0 6px", fontFamily: MONO, fontSize: 12.5, fontWeight: 700, color: l.color }}>{"Level " + l.level + " · " + l.title}</legend>
            {items[i].map((c) => {
              const on = checked.includes(c);
              return (
                <label key={c} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "6px 4px", cursor: "pointer", fontSize: 15, color: on ? "#FFFFFF" : "#D0DAE6", lineHeight: 1.45 }}>
                  <input type="checkbox" checked={on} onChange={() => toggle(c)} style={{ marginTop: 4, width: 17, height: 17, accentColor: l.color, flexShrink: 0 }} />{c}
                </label>
              );
            })}
          </fieldset>
        ))}
      </div>
      <div aria-live="polite" style={{ position: "sticky", top: 84, ...litPanel(L ? L.color : LEVELS_COLOR) }}>
        <p style={litLabel(L ? L.color : "#B8C8DA")}>{"Your level"}</p>
        <div aria-hidden="true" style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 5, margin: "12px 0 14px" }}>
          {levels.map((l, i) => <span key={l.level} style={{ height: 10, borderRadius: 5, background: i < reached ? l.color : "rgba(184,200,218,0.14)", boxShadow: i === reached - 1 ? `0 0 14px ${l.color}` : "none", transition: "all 0.35s ease" }} />)}
        </div>
        <p key={reached} className="bolt-anim" style={{ margin: 0, fontSize: 26, fontWeight: 700, color: "#FFFFFF", animation: "boltIn 0.3s ease-out both" }}>{L ? "Level " + L.level + ": " + L.title : "Not yet placed"}</p>
        <p style={{ margin: "6px 0 0", fontSize: 15.5, color: "#D0DAE6", lineHeight: 1.55 }}>{L ? L.analogy + "." : "Tick the statements that describe you today. Levels build on each other, so start from Level 1."}</p>
        {next && <div style={{ marginTop: 14, borderRadius: 10, padding: "10px 12px", background: "rgba(7,18,38,0.6)", border: `1px solid ${next.color}44` }}>
          <p style={litLabel(next.color)}>{"Next: Level " + next.level}</p>
          <p style={{ margin: "4px 0 0", fontSize: 15, color: "#E2EAF2", lineHeight: 1.45 }}>{next.competencies[0]}</p>
        </div>}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginTop: 14 }}>
          <span style={{ fontSize: 13, color: "#7F93AE" }}>{"A quick self-check, not an assessment."}</span>
          <BoltButton onClick={() => setChecked([])} style={{ background: "transparent", padding: "6px 12px", minHeight: 36 }}><span>{"Reset"}</span></BoltButton>
        </div>
      </div>
    </div>
  );
}

function LevelRoles() {
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.1);
  return (
    <div ref={ref} style={{ borderRadius: 14, padding: "18px clamp(14px, 2vw, 22px)", background: "rgba(16,34,66,0.55)", border: "1px solid rgba(184,200,218,0.18)" }}>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(110px, 38%) minmax(0, 1fr)", gap: 14, marginBottom: 8 }}>
        <span />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)" }}>{levels.map((l) => <span key={l.level} style={{ fontFamily: MONO, fontSize: 12.5, fontWeight: 700, color: l.color, textAlign: "center" }}>{"L" + l.level}</span>)}</div>
      </div>
      <div style={{ display: "grid", gap: 12 }}>
        {roleMapping.map((r, i) => {
          const [a, b] = r.levels.split("–").map(Number);
          return (
            <div key={r.role} style={{ display: "grid", gridTemplateColumns: "minmax(110px, 38%) minmax(0, 1fr)", gap: 14, alignItems: "center" }}>
              <span style={{ fontSize: 15.5, color: "#E2EAF2", lineHeight: 1.35 }}>{r.role}</span>
              <div style={{ position: "relative", height: 30, borderRadius: 8, background: "repeating-linear-gradient(90deg, rgba(184,200,218,0.07) 0 calc(20% - 2px), transparent calc(20% - 2px) 20%)" }}>
                <div className="bolt-anim" style={{ position: "absolute", top: 3, bottom: 3, left: `${((a - 1) / 5) * 100}%`, width: `${((b - a + 1) / 5) * 100}%`, borderRadius: 7, background: `linear-gradient(90deg, ${levels[a - 1].color}, ${levels[b - 1].color})`, boxShadow: `0 0 16px ${levels[b - 1].color}55`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 13, fontWeight: 700, color: "#0B1A33", transformOrigin: "left", ...(inView ? { animation: `boltGrowX 0.7s cubic-bezier(.2,.7,.2,1) ${0.1 + i * 0.12}s both` } : { transform: "scaleX(0)" }) }}>{r.levels}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function FrameworkPage({ onNavigate }: { onNavigate: Navigate }) {
  const sections = [{ id: "kl-levels", label: "Levels" }, { id: "kl-check", label: "Self-check" }, { id: "kl-roles", label: "Roles" }];
  return (
    <SolPage id="levels-page">
      <SolHero eyebrow="AI Literacy · Assessment framework" name="AI Knowledge Levels" color={LEVELS_COLOR}
        line1="Five levels, from writing a good prompt to customizing the model itself."
        line2="A shared yardstick for AI skills at McKesson: what each level can do, how to test for it in an interview, and the level each role should aim for."
        tiles={[{ head: "5 levels", label: "AI User to AI Architect", sub: "Cumulative: each includes the last" }, { head: "Level 2", label: "The floor for every role", sub: "Structure projects and engineer context" }, { head: "Testable", label: "Interview prompts per level", sub: "Three practical questions each" }]}
        sections={sections} />
      <SolSection id="kl-levels" num="01" label="Levels" title="Climb one level at a time" sub="Select a level to see its competencies and how to test for them." icon="trend" color={LEVELS_COLOR}>
        <LevelLadder />
      </SolSection>
      <SolSection id="kl-check" num="02" label="Self-check" title="Where are you today?" sub="Tick what you can already do. Your level is the highest one you reach without skipping a step." icon="check" color={LEVELS_COLOR}>
        <LevelSelfCheck />
      </SolSection>
      <SolSection id="kl-roles" num="03" label="Roles" title="Target levels by role" sub="The range each role should reach." icon="people" color={LEVELS_COLOR}>
        <LevelRoles />
        <LitCallout color={LEVELS_COLOR} title="Level 2 is the floor">{"Every role should reach at least Level 2: structuring AI projects, designing personas and engineering context. Levels are cumulative, so a Level 4 candidate demonstrates everything below it."}</LitCallout>
      </SolSection>
      <SolFooter strong="Skills set the pace." text="The AI Evolution page shows why the pace matters." onNavigate={onNavigate} cta={{ label: "AI Evolution", target: "timeline", color: EVO_COLOR }} />
    </SolPage>
  );
}

// ---------------- MPTS ROADMAP ----------------

function RoadmapFlow() {
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.1);
  const node = (t: (typeof portfolioTiers)[number], i: number) => (
    <div className="bolt-anim" style={{ borderRadius: 14, padding: "16px 18px", background: `linear-gradient(160deg, ${t.color}22, rgba(16,34,66,0.7) 60%)`, border: `1px solid ${t.color}66`, borderTop: `3px solid ${t.color}`, ...(inView ? { animation: `boltRise 0.55s cubic-bezier(.2,.7,.2,1) ${i * 0.25}s both` } : { opacity: 0 }) }}>
      <p style={{ margin: 0, fontSize: 19, fontWeight: 700, color: t.color }}>{t.title}</p>
      <p style={{ margin: "2px 0 8px", fontSize: 14, color: "#D0DAE6" }}>{t.subtitle}</p>
      <p style={{ margin: 0, fontSize: 13.5, color: "#B8C8DA", lineHeight: 1.45 }}>{t.apps.map((a) => a.name).join(", ")}</p>
    </div>
  );
  const arrow = (top: string, bottom: string, from: string, to: string, i: number) => (
    <div className="lit-flow-arrow" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, minWidth: 96 }}>
      <span style={{ fontFamily: MONO, fontSize: 12, color: "#D0DAE6", whiteSpace: "nowrap" }}>{top}</span>
      <svg aria-hidden="true" width="88" height="20" viewBox="0 0 88 20" className="lit-flow-svg">
        <defs><linearGradient id={`rmf-${i}`} x1="0" x2="1"><stop offset="0%" stopColor={from} /><stop offset="100%" stopColor={to} /></linearGradient></defs>
        <line x1="2" y1="10" x2="78" y2="10" stroke={`url(#rmf-${i})`} strokeWidth="3" strokeDasharray="7 5" className="bolt-anim" style={{ animation: "dpDash 0.9s linear infinite" }} />
        <path d="M76 4 84 10 76 16" fill="none" stroke={to} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span style={{ fontFamily: MONO, fontSize: 12, color: "#B8C8DA", whiteSpace: "nowrap" }}>{bottom}</span>
    </div>
  );
  const [lg, im, bo] = portfolioTiers;
  return (
    <div ref={ref} className="lit-flow" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto minmax(0, 1fr) auto minmax(0, 1fr)", gap: 8, alignItems: "stretch" }}>
      {node(lg, 0)}{arrow("Sourcegraph", "+ Blitzy", lg.color, im.color, 0)}{node(im, 1)}{arrow("Claude Code", "+ review gate", im.color, bo.color, 1)}{node(bo, 2)}
    </div>
  );
}

function RoadmapPortfolio() {
  const [sel, setSel] = useState<string | null>(null);
  const all = portfolioTiers.flatMap((t) => t.apps.map((a) => ({ ...a, tier: t })));
  const cur = all.find((a) => a.name === sel) || null;
  const cx: Record<string, string> = { HIGH: "#F87171", MEDIUM: "#FBBF24", LOW: "#34D399" };
  return (
    <div>
      <div className="lit-3col" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 12 }}>
        {portfolioTiers.map((t) => (
          <div key={t.id} style={{ borderRadius: 14, padding: "14px", background: "rgba(16,34,66,0.55)", border: `1px solid ${t.color}44` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }}>
              <p style={{ margin: 0, fontSize: 17, fontWeight: 700, color: t.color }}>{t.title}</p>
              <span style={{ fontFamily: MONO, fontSize: 12, color: "#B8C8DA" }}>{t.apps.length + (t.apps.length === 1 ? " app" : " apps")}</span>
            </div>
            <div style={{ display: "grid", gap: 6 }}>
              {t.apps.map((a) => {
                const on = sel === a.name;
                return (
                  <button key={a.name} type="button" aria-pressed={on} onClick={() => setSel(on ? null : a.name)} style={{ fontFamily: "inherit", textAlign: "left", cursor: "pointer", borderRadius: 10, padding: "10px 12px", border: `1px solid ${on ? t.color : "rgba(184,200,218,0.16)"}`, background: on ? `${t.color}1F` : "rgba(7,18,38,0.5)", boxShadow: on ? `0 0 16px ${t.color}44` : "none", color: "#FFFFFF", transition: "all 0.2s ease" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 8 }}><span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: "50%", background: t.color, flexShrink: 0 }} /><span style={{ fontSize: 15, fontWeight: 700 }}>{a.name}</span></span>
                    <span style={{ display: "block", fontSize: 13.5, color: "#B8C8DA", lineHeight: 1.35, marginTop: 3 }}>{a.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div aria-live="polite" style={{ marginTop: 12 }}>
        {cur ? (
          <div key={cur.name} className="bolt-anim" style={{ ...litPanel(cur.tier.color), animation: "boltIn 0.3s ease-out both" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "space-between", alignItems: "baseline" }}>
              <h3 style={{ margin: 0, fontSize: 22, color: "#FFFFFF" }}>{cur.name}</h3>
              <span style={litLabel(cur.tier.color)}>{cur.tier.title + " tier"}</span>
            </div>
            <p style={{ margin: "6px 0 14px", fontSize: 16, color: "#D0DAE6" }}>{cur.desc}</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 170px), 1fr))", gap: 10 }}>
              {[
                "users" in cur && cur.users ? { k: "Users", v: cur.users } : null,
                "age" in cur && cur.age ? { k: "Age", v: cur.age } : null,
                "status" in cur && cur.status ? { k: "Status", v: cur.status } : null,
                { k: cur.target === "native" ? "On Bolt" : "Bolt migration", v: cur.migration },
              ].filter((x): x is { k: string; v: string } => x !== null).map((x) => (
                <div key={x.k} style={{ borderRadius: 10, padding: "10px 12px", background: "rgba(7,18,38,0.6)", border: "1px solid rgba(184,200,218,0.15)" }}>
                  <p style={litLabel()}>{x.k}</p>
                  <p style={{ margin: "4px 0 0", fontSize: 16, fontWeight: 600, color: "#FFFFFF" }}>{x.v}</p>
                </div>
              ))}
              {cur.complexity in cx && <div style={{ borderRadius: 10, padding: "10px 12px", background: "rgba(7,18,38,0.6)", border: `1px solid ${cx[cur.complexity]}55` }}>
                <p style={litLabel()}>{"Complexity"}</p>
                <p style={{ margin: "4px 0 0", fontSize: 16, fontWeight: 700, color: cx[cur.complexity] }}>{cur.complexity}</p>
              </div>}
            </div>
          </div>
        ) : (
          <div style={{ borderRadius: 12, padding: 16, border: "1.5px dashed rgba(184,200,218,0.28)", fontSize: 15, color: "#7F93AE", textAlign: "center" }}>{"Select any application to see its users, migration window and complexity."}</div>
        )}
      </div>
    </div>
  );
}

function RoadmapPaths() {
  const [sel, setSel] = useState(0);
  const p = migrationPaths[sel];
  return (
    <div>
      <div role="tablist" className="lit-3col" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 10 }}>
        {migrationPaths.map((m, i) => {
          const on = i === sel;
          return (
            <button key={m.id} type="button" role="tab" aria-selected={on} onClick={() => setSel(i)} style={{ fontFamily: "inherit", textAlign: "left", cursor: "pointer", borderRadius: 12, padding: "14px 16px", border: `1.5px solid ${on ? m.color : "rgba(184,200,218,0.2)"}`, background: on ? `${m.color}1F` : "rgba(16,34,66,0.6)", boxShadow: on ? `0 0 20px ${m.color}44` : "none", color: "#FFFFFF", transition: "all 0.2s ease" }}>
              <span style={{ display: "block", fontSize: 16, fontWeight: 700, color: on ? "#FFFFFF" : m.color }}>{m.title}</span>
              <span style={{ display: "block", fontSize: 13.5, color: "#B8C8DA", marginTop: 3, lineHeight: 1.35 }}>{m.subtitle}</span>
              <span style={{ display: "block", fontFamily: MONO, fontSize: 12.5, color: m.color, marginTop: 8 }}>{m.timeline}</span>
            </button>
          );
        })}
      </div>
      <div role="tabpanel" key={p.id} className="bolt-anim" style={{ ...litPanel(p.color), marginTop: 12, animation: "boltIn 0.35s ease-out both" }}>
        <p style={litLabel(p.color)}>{"Applications: " + p.apps}</p>
        <p style={{ margin: "8px 0 16px", fontSize: 16.5, color: "#E2EAF2", lineHeight: 1.65, maxWidth: 900 }}>{p.description}</p>
        <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${p.steps.length > 4 ? 170 : 200}px), 1fr))`, gap: 8 }}>
          {p.steps.map((s, k) => (
            <li key={s} className="bolt-anim" style={{ borderRadius: 10, padding: "12px 12px", background: "rgba(7,18,38,0.6)", border: `1px solid ${p.color}44`, animation: `boltIn 0.35s ease-out ${0.1 + k * 0.1}s both` }}>
              <span style={{ display: "inline-flex", width: 24, height: 24, borderRadius: "50%", alignItems: "center", justifyContent: "center", background: `${p.color}2E`, fontFamily: MONO, fontSize: 12.5, fontWeight: 700, color: p.color }}>{String(k + 1)}</span>
              <p style={{ margin: "8px 0 0", fontSize: 14.5, color: "#E2EAF2", lineHeight: 1.4 }}>{s}</p>
            </li>
          ))}
        </ol>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 14, alignItems: "center" }}>
          <span style={litLabel()}>{"Tools"}</span>
          {p.tools.map((t) => <span key={t} style={{ fontSize: 14, color: "#FFFFFF", background: `${p.color}1F`, border: `1px solid ${p.color}55`, borderRadius: 999, padding: "4px 12px" }}>{t}</span>)}
        </div>
      </div>
    </div>
  );
}

function RoadmapTools() {
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.1);
  const sc = (s: string) => s === "Approved" ? "#34D399" : s === "Pending AI Council" ? "#FBBF24" : "#60A5FA";
  return (
    <div ref={ref} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))", gap: 12 }}>
      {aiToolsRoadmap.map((t, i) => (
        <div key={t.name} className="bolt-anim" style={{ borderRadius: 14, padding: "16px 16px", background: `linear-gradient(165deg, ${t.color}16, rgba(16,34,66,0.7) 55%)`, border: `1px solid ${t.color}55`, borderTop: `3px solid ${t.color}`, display: "flex", flexDirection: "column", gap: 10, ...(inView ? { animation: `boltRise 0.55s cubic-bezier(.2,.7,.2,1) ${i * 0.1}s both` } : { opacity: 0 }) }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "flex-start" }}>
            <p style={{ margin: 0, fontSize: 17, fontWeight: 700, color: "#FFFFFF" }}>{t.name}</p>
            <span style={{ fontFamily: MONO, fontSize: 11.5, fontWeight: 600, color: sc(t.status), border: `1px solid ${sc(t.status)}77`, background: `${sc(t.status)}14`, borderRadius: 4, padding: "1px 6px", whiteSpace: "nowrap" }}>{t.status}</span>
          </div>
          <p style={{ margin: 0, fontSize: 14.5, color: "#D0DAE6", lineHeight: 1.5, flex: 1 }}>{t.desc}</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>{t.tiers.map((x) => <span key={x} style={{ fontSize: 12, color: "#E2EAF2", background: "rgba(184,200,218,0.1)", borderRadius: 4, padding: "2px 7px" }}>{x}</span>)}</div>
          <p style={{ margin: 0, fontSize: 13.5, color: "#B8C8DA", borderTop: "1px solid rgba(184,200,218,0.12)", paddingTop: 8 }}>{"Limitation: " + t.limitation}</p>
        </div>
      ))}
    </div>
  );
}

function RoadmapTimeline() {
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.1);
  return (
    <div ref={ref}>
      <div aria-hidden="true" style={{ height: 4, borderRadius: 2, background: `linear-gradient(90deg, ${timelineBands.map((b) => b.color).join(", ")})`, transformOrigin: "left", marginBottom: 12, ...(inView ? { animation: "boltGrowX 1.2s cubic-bezier(.4,0,.2,1) both" } : { transform: "scaleX(0)" }) }} />
      <div className="lit-3col" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 12 }}>
        {timelineBands.map((b, i) => (
          <div key={b.id} className="bolt-anim" style={{ borderRadius: 14, padding: "16px 16px", background: "rgba(16,34,66,0.6)", border: `1px solid ${b.color}55`, ...(inView ? { animation: `boltRise 0.55s cubic-bezier(.2,.7,.2,1) ${0.2 + i * 0.3}s both` } : { opacity: 0 }) }}>
            <p style={litLabel(b.color)}>{b.label}</p>
            <p style={{ margin: "3px 0 10px", fontSize: 19, fontWeight: 700, color: "#FFFFFF" }}>{b.title}</p>
            <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 8 }}>
              {b.actions.map((a) => <li key={a} style={{ display: "flex", gap: 9, fontSize: 14.5, color: "#E2EAF2", lineHeight: 1.45 }}><LitMark good color={b.color} />{a}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function MptsRoadmapPage({ onNavigate }: { onNavigate: Navigate }) {
  const sections = [{ id: "rm-portfolio", label: "Portfolio" }, { id: "rm-paths", label: "Paths" }, { id: "rm-tools", label: "Tooling" }, { id: "rm-timeline", label: "Timeline" }];
  return (
    <SolPage id="roadmap-page">
      <SolHero eyebrow="Roadmap · Application portfolio" name="MPTS Roadmap" status="Building" statusColor="#F59E0B" color={ROADMAP_COLOR}
        line1="Every application has a path to Bolt. The question is sequence, not whether."
        line2="A three-tier view of the applications MPTS manages, where each one is headed, and the tools and timelines that get it there."
        tiles={[{ head: "3 tiers", label: "Legacy, Intermediate, Bolt", sub: "Where every application sits today" }, { head: "3 paths", label: "Migrate, modernize or rewrite", sub: "Matched to codebase size and risk" }, { head: "1 gate", label: "AI Council tool approval", sub: "Unlocks the whole roadmap" }]}
        sections={sections} />
      <SolSection id="rm-portfolio" num="01" label="Portfolio" title="Three tiers, one direction" sub="Applications move left to right as tooling and the platform mature. Select any application for detail." icon="layers" color={ROADMAP_COLOR}>
        <RoadmapFlow />
        <div style={{ marginTop: 14 }}><RoadmapPortfolio /></div>
      </SolSection>
      <SolSection id="rm-paths" num="02" label="Paths" title="Three ways to get to Bolt" sub="The route depends on how big and how old the codebase is." icon="repeat" color={ROADMAP_COLOR}>
        <RoadmapPaths />
      </SolSection>
      <SolSection id="rm-tools" num="03" label="Tooling" title="The AI tools each path needs" sub="Approval status sets the pace of the whole roadmap." icon="code" color={ROADMAP_COLOR}>
        <RoadmapTools />
      </SolSection>
      <SolSection id="rm-timeline" num="04" label="Timeline" title="Foundation, acceleration, transformation" sub="What happens in each window." icon="trend" color={ROADMAP_COLOR}>
        <RoadmapTimeline />
        <LitCallout color={ROADMAP_COLOR} title="What it comes down to">
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 6 }}>
            {["Every application in the portfolio has a path to Bolt; the question is sequence, not whether", "Intermediate apps move first because they are smaller, modern and prove the migration pattern", "Legacy modernization needs new tooling (Sourcegraph, Blitzy), which needs AI Council tool expansion", "The AI Council decision is the single gate: approve tool expansion and the whole roadmap accelerates"].map((t) => <li key={t} style={{ display: "flex", gap: 9 }}><LitMark good color={ROADMAP_COLOR} />{t}</li>)}
          </ul>
        </LitCallout>
      </SolSection>
      <SolFooter strong="Sequence, not whether." text="The Value page shows what the portfolio is worth along the way." onNavigate={onNavigate} cta={{ label: "Value", target: "value", color: VALUE_COLOR }} />
    </SolPage>
  );
}

// ---------------- VALUE ----------------

const fmtM = (v: number) => `$${(v / 1000000).toFixed(2)}M`;
const valueTotals = { customer: valueProjects.reduce((s, p) => s + p.customerRaw, 0), sdlc: valueProjects.reduce((s, p) => s + p.sdlcRaw, 0) };
const VALUE_CUST = "#34D399";
const VALUE_SDLC = "#60A5FA";

function ValueBoard() {
  const [metric, setMetric] = useState<"customer" | "sdlc" | "both">("both");
  const [open, setOpen] = useState<string | null>(null);
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.1);
  const score = (p: (typeof valueProjects)[number]) => metric === "customer" ? p.customerRaw : metric === "sdlc" ? p.sdlcRaw : p.customerRaw + p.sdlcRaw;
  const rows = [...valueProjects].sort((a, b) => score(b) - score(a));
  const max = Math.max(...valueProjects.map((p) => metric === "both" ? p.customerRaw + p.sdlcRaw : Math.max(p.customerRaw, p.sdlcRaw)));
  const opts: { id: "customer" | "sdlc" | "both"; label: string; c: string }[] = [{ id: "both", label: "Combined", c: VALUE_COLOR }, { id: "customer", label: "Customer value", c: VALUE_CUST }, { id: "sdlc", label: "SDLC value", c: VALUE_SDLC }];
  const sc = (s: string) => s === "Live" ? "#34D399" : "#FBBF24";
  return (
    <div ref={ref}>
      <div role="radiogroup" aria-label="Rank by" style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginBottom: 12 }}>
        <span style={litLabel()}>{"Rank by"}</span>
        {opts.map((o) => <button key={o.id} type="button" role="radio" aria-checked={metric === o.id} onClick={() => setMetric(o.id)} style={{ fontFamily: "inherit", fontSize: 14.5, fontWeight: 700, padding: "8px 14px", borderRadius: 9, cursor: "pointer", border: `1.5px solid ${metric === o.id ? o.c : "rgba(184,200,218,0.25)"}`, background: metric === o.id ? `${o.c}22` : "rgba(16,34,66,0.6)", color: "#FFFFFF" }}>{o.label}</button>)}
      </div>
      <div key={metric} style={{ display: "grid", gap: 8 }}>
        {rows.map((p, i) => {
          const on = open === p.name;
          const seg = (v: number, c: string, d: number) => <span className="bolt-anim" style={{ display: "block", height: "100%", width: `${(v / max) * 100}%`, background: `linear-gradient(90deg, ${c}88, ${c})`, transformOrigin: "left", ...(inView ? { animation: `boltGrowX 0.8s cubic-bezier(.2,.7,.2,1) ${d}s both` } : { transform: "scaleX(0)" }) }} />;
          return (
            <div key={p.name} className="bolt-anim" style={{ borderRadius: 12, border: `1px solid ${on ? p.color : "rgba(184,200,218,0.16)"}`, background: on ? `${p.color}12` : "rgba(16,34,66,0.55)", animation: `boltIn 0.35s ease-out ${i * 0.06}s both` }}>
              <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : p.name)} style={{ fontFamily: "inherit", width: "100%", textAlign: "left", cursor: "pointer", background: "transparent", border: "none", color: "#FFFFFF", display: "grid", gridTemplateColumns: "minmax(110px, 170px) minmax(0, 1fr) auto", gap: 14, alignItems: "center", padding: "12px 14px" }}>
                <span>
                  <span style={{ display: "flex", alignItems: "center", gap: 8 }}><span aria-hidden="true" style={{ width: 4, height: 22, borderRadius: 2, background: p.color }} /><span style={{ fontSize: 16, fontWeight: 700 }}>{p.name}</span></span>
                  <span style={{ fontFamily: MONO, fontSize: 11.5, fontWeight: 600, color: sc(p.status), marginLeft: 12 }}>{p.status}</span>
                </span>
                <span style={{ display: "grid", gap: 4 }}>
                  {metric === "both" ? (
                    <span style={{ display: "flex", height: 16, borderRadius: 5, overflow: "hidden", background: "rgba(184,200,218,0.07)" }}>{seg(p.customerRaw, VALUE_CUST, 0.1 + i * 0.08)}{seg(p.sdlcRaw, VALUE_SDLC, 0.3 + i * 0.08)}</span>
                  ) : (
                    <span style={{ display: "flex", height: 16, borderRadius: 5, overflow: "hidden", background: "rgba(184,200,218,0.07)" }}>{seg(metric === "customer" ? p.customerRaw : p.sdlcRaw, metric === "customer" ? VALUE_CUST : VALUE_SDLC, 0.1 + i * 0.08)}</span>
                  )}
                </span>
                <span style={{ fontFamily: MONO, fontSize: 15.5, fontWeight: 700, textAlign: "right", whiteSpace: "nowrap", color: metric === "customer" ? VALUE_CUST : metric === "sdlc" ? VALUE_SDLC : "#FFFFFF" }}>{fmtM(score(p))}</span>
              </button>
              {on && <div className="bolt-anim" style={{ padding: "0 14px 14px", animation: "boltIn 0.25s ease-out both" }}>
                <p style={{ margin: "0 0 10px", fontSize: 15, color: "#D0DAE6", lineHeight: 1.55 }}>{p.desc}</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
                  <span style={{ fontSize: 14, color: "#B8C8DA" }}>{"Customer value "}<strong style={{ fontFamily: MONO, color: VALUE_CUST }}>{p.customerValue}</strong></span>
                  <span style={{ fontSize: 14, color: "#B8C8DA" }}>{"SDLC value "}<strong style={{ fontFamily: MONO, color: VALUE_SDLC }}>{p.sdlcValue}</strong></span>
                </div>
              </div>}
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", gap: 18, marginTop: 10, flexWrap: "wrap" }}>
        {[{ c: VALUE_CUST, l: "Annual customer value" }, { c: VALUE_SDLC, l: "SDLC value" }].map((x) => <span key={x.l} style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13.5, color: "#B8C8DA" }}><span style={{ width: 16, height: 8, borderRadius: 4, background: x.c }} />{x.l}</span>)}
        <span style={{ fontSize: 13.5, color: "#7F93AE" }}>{"Select a row for detail."}</span>
      </div>
    </div>
  );
}

function ValueMix() {
  const [hover, setHover] = useState<string | null>(null);
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.1);
  const bars: { label: string; total: number; key: "customerRaw" | "sdlcRaw"; c: string }[] = [{ label: "Annual customer value", total: valueTotals.customer, key: "customerRaw", c: VALUE_CUST }, { label: "SDLC value", total: valueTotals.sdlc, key: "sdlcRaw", c: VALUE_SDLC }];
  return (
    <div ref={ref} style={{ display: "grid", gap: 18 }}>
      {bars.map((b, bi) => (
        <div key={b.label}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
            <span style={{ fontSize: 15.5, fontWeight: 600, color: "#FFFFFF" }}>{b.label}</span>
            <span style={{ fontFamily: MONO, fontSize: 16, fontWeight: 700, color: b.c }}>{fmtM(b.total)}</span>
          </div>
          <div style={{ display: "flex", height: 40, borderRadius: 10, overflow: "hidden", gap: 2, transformOrigin: "left", ...(inView ? { animation: `boltGrowX 1s cubic-bezier(.4,0,.2,1) ${bi * 0.25}s both` } : { transform: "scaleX(0)" }) }}>
            {valueProjects.map((p) => {
              const share = p[b.key] / b.total;
              const dim = hover !== null && hover !== p.name;
              return (
                <button key={p.name} type="button" onMouseEnter={() => setHover(p.name)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(p.name)} onBlur={() => setHover(null)} aria-label={`${p.name}: ${Math.round(share * 100)}% of ${b.label}`} style={{ flex: `${share} 1 0`, minWidth: 0, border: "none", cursor: "default", background: p.color, opacity: dim ? 0.3 : 1, transition: "opacity 0.2s ease", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 12.5, fontWeight: 700, color: "#0B1A33", overflow: "hidden", whiteSpace: "nowrap", padding: 0 }}>{share >= 0.11 ? Math.round(share * 100) + "%" : ""}</button>
              );
            })}
          </div>
        </div>
      ))}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 16px" }}>
        {valueProjects.map((p) => <span key={p.name} onMouseEnter={() => setHover(p.name)} onMouseLeave={() => setHover(null)} style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 14, color: hover === p.name ? "#FFFFFF" : "#D0DAE6", fontWeight: hover === p.name ? 700 : 400 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: p.color }} />{p.name}</span>)}
      </div>
    </div>
  );
}

function ValueTotals() {
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.4);
  const t = useCountUp(inView, 1600);
  const cells = [{ v: valueTotals.customer, l: "Annual customer value", s: "Revenue impact, cost avoidance, efficiency gains", c: VALUE_CUST }, { v: valueTotals.sdlc, l: "SDLC value", s: "Traditional development cost that AI tooling compresses", c: VALUE_SDLC }, { v: valueTotals.customer + valueTotals.sdlc, l: "Combined portfolio value", s: "Total measurable impact across " + valueProjects.length + " applications", c: VALUE_COLOR }];
  return (
    <div ref={ref} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))", gap: 12 }}>
      {cells.map((c) => (
        <div key={c.l} style={{ borderRadius: 14, padding: "22px 22px", textAlign: "center", background: `linear-gradient(165deg, ${c.c}1A, rgba(16,34,66,0.7) 60%)`, border: `1px solid ${c.c}55`, boxShadow: inView ? `0 0 30px ${c.c}1F` : "none", transition: "box-shadow 1s ease" }}>
          <p style={{ margin: 0, fontFamily: MONO, fontSize: "clamp(28px, 3.5vw, 36px)", fontWeight: 700, color: c.c, lineHeight: 1.1 }}>{fmtM(c.v * t)}</p>
          <p style={{ margin: "10px 0 2px", fontSize: 16, fontWeight: 600, color: "#FFFFFF" }}>{c.l}</p>
          <p style={{ margin: 0, fontSize: 14, color: "#B8C8DA" }}>{c.s}</p>
        </div>
      ))}
    </div>
  );
}

function ValuePage({ onNavigate }: { onNavigate: Navigate }) {
  const sections = [{ id: "va-apps", label: "By application" }, { id: "va-mix", label: "Mix" }, { id: "va-total", label: "Totals" }];
  return (
    <SolPage id="value-page">
      <SolHero eyebrow="Roadmap · Portfolio value" name="Value" color={VALUE_COLOR}
        line1="What the portfolio is worth to customers, and what it would cost to build the old way."
        line2="Annual customer value is the business impact each application delivers. SDLC value is the cost to build and maintain it with traditional development: the investment AI-powered development compresses."
        tiles={[{ head: fmtM(valueTotals.customer), label: "Annual customer value", sub: "Across " + valueProjects.length + " applications" }, { head: fmtM(valueTotals.sdlc), label: "SDLC value", sub: "Traditional build-and-maintain cost" }, { head: fmtM(valueTotals.customer + valueTotals.sdlc), label: "Combined", sub: "Total measurable impact" }]}
        sections={sections} />
      <SolSection id="va-apps" num="01" label="By application" title="Where the value sits" sub="Re-rank the portfolio by customer value, SDLC value, or both." icon="chart" color={VALUE_COLOR}>
        <ValueBoard />
      </SolSection>
      <SolSection id="va-mix" num="02" label="Mix" title="Each application's share" sub="How the totals split across the portfolio. Hover an application to isolate it." icon="sliders" color={VALUE_COLOR}>
        <ValueMix />
      </SolSection>
      <SolSection id="va-total" num="03" label="Totals" title="The portfolio in three numbers" icon="target" color={VALUE_COLOR}>
        <ValueTotals />
      </SolSection>
      <SolFooter strong="Value compounds with speed." text="The roadmap shows the order in which each application gets there." onNavigate={onNavigate} cta={{ label: "MPTS Roadmap", target: "roadmap", color: ROADMAP_COLOR }} />
    </SolPage>
  );
}

// ============================================================
// ACC — ACCELERATE 2026 PRESENTER (Option A: prototype + local fallback)
// Stage copy follows the Accelerate Feature Spec v2.2. Synthetic data only.
// ============================================================

const ACC_COLOR = "#FB923C";

// One status configuration, rendered by one chip component (spec 2.4)
const ACC_STATUS: Record<string, string> = { ira: "Building", titan: "Live", meridian: "Live", retentioniq: "Building", practice: "Pilot" };
const ACC_PRACTICE_NAME = PRACTICE_NAME; // driven from the site-wide product name; flip in one place
// Stage switches. showPlaceholders = true marks every pending input on screen; set false for the real stage
const ACC_CONFIG: { showPlaceholders: boolean; followUp: string | null; buildStats: { k: string; v: string }[] | null } = { showPlaceholders: false, followUp: null, buildStats: null };

const ACC_PRODUCT_COLORS: Record<string, string> = { ira: "#60A5FA", titan: "#F59E0B", meridian: "#A78BFA", retentioniq: "#F472B6", practice: "#F87171" };
const accStatusColor = (s: string) => s === "Live" ? "#34D399" : s === "Pilot" ? "#A78BFA" : "#FBBF24";

// Stage units: designed at 1920x1080, scaled to the screen
const U = (n: number) => `calc(${n} * var(--u))`;

// ---------------- IRA MODEL (all formulas live here; integer cents) ----------------
// IRA-MODEL-START
type IraBasis = "actual" | "wac" | "asp";
type IraInput = { wac: number; asp: number; mfp: number; acq: number; basis: IraBasis };
type IraCard = { id: "A" | "B" | "C" | "D"; practicePays: number; medicarePays: number; extra: number; extraLabel: string; margin: number; coinsurance: number; underwater: boolean };
function iraAddOn(cents: number) { return Math.round((cents * 1043) / 1000); }
function iraCoins(cents: number) { return Math.round((cents * 212) / 1000); }
function iraModel(i: IraInput): IraCard[] {
  const aspPay = iraAddOn(i.asp);
  const mfpPay = iraAddOn(i.mfp);
  const refund = i.basis === "actual" ? Math.max(i.acq - i.mfp, 0) : i.basis === "wac" ? i.wac - i.mfp : i.asp - i.mfp;
  const rebate = Math.round(((i.asp - i.mfp) * 106) / 100);
  const a = aspPay - i.acq, b = mfpPay - i.mfp, c = mfpPay + refund - i.acq, d = aspPay - i.acq;
  return [
    { id: "A", practicePays: i.acq, medicarePays: aspPay, extra: 0, extraLabel: "", margin: a, coinsurance: iraCoins(i.asp), underwater: a < 0 },
    { id: "B", practicePays: i.mfp, medicarePays: mfpPay, extra: 0, extraLabel: "", margin: b, coinsurance: iraCoins(i.mfp), underwater: b < 0 },
    { id: "C", practicePays: i.acq, medicarePays: mfpPay, extra: refund, extraLabel: "Manufacturer refund", margin: c, coinsurance: iraCoins(i.mfp), underwater: c < 0 },
    { id: "D", practicePays: i.acq, medicarePays: aspPay, extra: rebate, extraLabel: "Manufacturer rebate to CMS", margin: d, coinsurance: iraCoins(i.mfp), underwater: d < 0 },
  ];
}
// IRA-MODEL-END
const accMoney = (cents: number) => `${cents < 0 ? "-" : ""}$${(Math.abs(cents) / 100).toFixed(2)}`;

// ---------------- SHARED STAGE PIECES ----------------

function AccChip({ product }: { product: string }) {
  const s = ACC_STATUS[product];
  const c = accStatusColor(s);
  return <span style={{ display: "inline-flex", alignItems: "center", gap: U(10), fontFamily: MONO, fontSize: U(22), fontWeight: 700, color: c, border: `${U(2)} solid ${c}`, background: `${c}1F`, borderRadius: U(8), padding: `${U(4)} ${U(14)}` }}><span aria-hidden="true" style={{ width: U(10), height: U(10), borderRadius: "50%", background: c }} />{s}</span>;
}

function AccIllustrative({ text = "Illustrative data" }: { text?: string }) {
  return <span style={{ fontFamily: MONO, fontSize: U(20), fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: "#BFDBFE", border: `${U(2)} solid #93C5FD`, borderRadius: U(6), padding: `${U(4)} ${U(12)}` }}>{text}</span>;
}

function AccPending({ what, h = 120 }: { what: string; h?: number }) {
  if (!ACC_CONFIG.showPlaceholders) return null;
  return <div style={{ minHeight: U(h), border: `${U(3)} dashed #FBBF24`, borderRadius: U(14), display: "flex", alignItems: "center", justifyContent: "center", padding: U(16), fontFamily: MONO, fontSize: U(22), color: "#FDE68A", textAlign: "center", background: "rgba(251,191,36,0.06)" }}>{"Pending: " + what}</div>;
}

function AccHeader({ product, name, problem, does, extra }: { product: string; name: string; problem: string; does: string; extra?: React.ReactNode }) {
  const c = ACC_PRODUCT_COLORS[product];
  return (
    <header style={{ marginBottom: U(26) }}>
      <div style={{ display: "flex", alignItems: "center", gap: U(20), flexWrap: "wrap" }}>
        <h1 style={{ margin: 0, fontSize: U(68), fontWeight: 700, color: "#FFFFFF", letterSpacing: -1, lineHeight: 1.05 }}><span style={{ color: c }}>{"● "}</span>{name}</h1>
        <AccChip product={product} />
        <span style={{ flex: 1 }} />
        <AccIllustrative />
        {extra}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: U(28), marginTop: U(16) }}>
        <p style={{ margin: 0, fontSize: U(28), color: "#E2EAF2", lineHeight: 1.35 }}><strong style={{ color: "#FCA5A5", fontFamily: MONO, fontSize: U(20), letterSpacing: 1, display: "block" }}>{"THE PROBLEM"}</strong>{problem}</p>
        <p style={{ margin: 0, fontSize: U(28), color: "#E2EAF2", lineHeight: 1.35 }}><strong style={{ color: c, fontFamily: MONO, fontSize: U(20), letterSpacing: 1, display: "block" }}>{"WHAT IT DOES"}</strong>{does}</p>
      </div>
    </header>
  );
}

// Stage motion: one multiplier for every ACC duration and delay; tune after the projector test
const ACC_MOTION = 1;
const accDur = (s: number) => `${(s * ACC_MOTION).toFixed(2)}s`;
const accIn = (d = 0): React.CSSProperties => ({ animation: `boltIn ${accDur(0.28)} ease-out ${accDur(d)} both` });
// Tweens a number to its new target and settles; snaps straight to the target under reduced motion
function useAccTween(target: number, duration = 0.8, startFrom?: number, delay = 0) {
  const [v, setV] = useState(startFrom ?? target);
  const cur = useRef(startFrom ?? target);
  useEffect(() => {
    if (prefersReducedMotion() || cur.current === target) { cur.current = target; setV(target); return; }
    const a = cur.current;
    const ms = duration * 1000 * ACC_MOTION;
    let raf = 0;
    let t0 = 0;
    const tick = (now: number) => {
      if (!t0) t0 = now;
      const x = Math.min(1, (now - t0) / ms);
      const val = a + (target - a) * (1 - Math.pow(1 - x, 3));
      cur.current = val;
      setV(val);
      if (x < 1) raf = requestAnimationFrame(tick);
    };
    const timer = window.setTimeout(() => { raf = requestAnimationFrame(tick); }, delay * 1000 * ACC_MOTION);
    return () => { window.clearTimeout(timer); cancelAnimationFrame(raf); };
  }, [target, duration, delay]);
  return v;
}
function AccNum({ to, fmt, from, duration = 0.8, delay = 0 }: { to: number; fmt: (n: number) => string; from?: number; duration?: number; delay?: number }) {
  const v = useAccTween(to, duration, from, delay);
  return <>{fmt(v)}</>;
}

// ---------------- 2.1 TITLE ----------------
const ACC_STACK_LABELS = {
  apps: { title: "Applications", sub: "Solutions for your practice" },
  bolt: { title: "Build", sub: "Build fast with AI" },
  data: { title: "Data", sub: "Governed data" },
};
function AccTitle() {
  return (
    <div style={{ height: "100%", display: "grid", gridTemplateColumns: `1fr ${U(720)}`, gap: U(32), alignItems: "center" }}>
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
      <p className="bolt-anim" style={{ ...accIn(0), margin: 0, fontFamily: MONO, fontSize: U(26), fontWeight: 700, letterSpacing: 3, color: ACC_COLOR }}>{"McKESSON ACCELERATE 2026"}</p>
      <h1 className="bolt-anim" style={{ ...accIn(0.05), margin: `${U(18)} 0 0`, fontSize: U(128), fontWeight: 700, letterSpacing: -2, color: "#FFFFFF", lineHeight: 1 }}>{"Building the Future"}</h1>
      <p className="bolt-anim" style={{ ...accIn(0.1), margin: `${U(24)} 0 0`, fontSize: U(44), color: "#E2EAF2" }}>{"Accelerating Care with Technical Innovation"}</p>
      <div className="bolt-anim" style={{ ...accIn(0.15), marginTop: U(70), display: "flex", alignItems: "center", gap: U(28) }}>
        <span style={{ width: U(6), height: U(118), background: ACC_COLOR, borderRadius: U(3) }} />
        <div><p style={{ margin: 0, fontSize: U(34), fontWeight: 700, color: "#FFFFFF" }}>{"Dan Lodder"}</p><p style={{ margin: `${U(4)} 0 0`, fontSize: U(28), color: "#FFFFFF" }}>{"Vice President, Provider Technology"}</p><p style={{ margin: `${U(4)} 0 0`, fontSize: U(28), color: "#E2EAF2" }}>{"McKesson"}</p></div>
      </div>
    </div>
      <div className="bolt-anim" style={{ ...accIn(0.2) }}><BoltHeroStack autoExplode maxWidth={4000} labels={ACC_STACK_LABELS} ariaLabel="Applications built on a fast build layer, which runs on governed data" /></div>
    </div>
  );
}

// ---------------- 2.2 SHRINKING TIMELINE ----------------
const accEras = [
  { era: "Mainframe", years: "1960s–80s", ship: "Years", w: 100, detail: "Specialist teams wrote software for one central computer. Every change waited in a long queue. Only the biggest problems were worth the cost." },
  { era: "PC / client-server", years: "1980s–90s", ship: "12–18 months", w: 46, detail: "Software moved onto desktops, but every release had to be installed machine by machine. Big projects, big budgets." },
  { era: "Web / SaaS", years: "2000s", ship: "Quarters", w: 24, detail: "Apps moved into the browser. One update reached everyone, so releases went from yearly to quarterly." },
  { era: "Cloud / agile", years: "2010s", ship: "Weeks to months", w: 11, detail: "Rented computing and small, frequent releases. Even so, a new app still took months to staff and build." },
  { era: "AI-assisted", years: "2023 → now", ship: "Days to weeks", w: 3.5, detail: "You describe what's needed. AI coding agents write and test the code, and people review it before it ships." },
];
const accInflections = [
  { when: "Nov 2022", text: "ChatGPT puts conversational AI in everyone's hands." },
  { when: "2023–24", text: "Coding assistants suggest code as developers type." },
  { when: "2024", text: "Reasoning models work through a problem step by step before answering." },
  { when: "2025–26", text: "Agents arrive: AI that takes actions with tools and computers to finish multi-step tasks, including writing and testing software." },
];
function AccTimeline({ beat }: { beat: number }) {
  const shown = Math.min(beat, accEras.length);
  const ai = beat > accEras.length;
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: U(24), flexWrap: "wrap" }}>
        <h1 style={{ margin: 0, fontSize: U(64), color: "#FFFFFF", fontWeight: 700, letterSpacing: -1 }}>{"How long to ship a business app?"}</h1>
        <AccIllustrative text="Illustrative timings" />
      </div>
      <div style={{ marginTop: U(36), display: "grid", gap: U(16) }}>
        {accEras.map((e, i) => {
          const on = i < shown;
          const last = i === accEras.length - 1;
          return (
            <div key={e.era} style={{ display: "grid", gridTemplateColumns: `${U(360)} 1fr`, gap: U(28), alignItems: "center", opacity: on ? 1 : 0.18, transition: "opacity 0.25s ease" }}>
              <div><p style={{ margin: 0, fontSize: U(32), fontWeight: 700, color: "#FFFFFF" }}>{e.era}</p><p style={{ margin: 0, fontFamily: MONO, fontSize: U(22), color: "#E2EAF2" }}>{e.years}</p></div>
              <div style={{ display: "flex", alignItems: "center", gap: U(20) }}>
                <div className={last ? "bolt-anim" : undefined} style={{ height: U(56), width: `${e.w}%`, minWidth: U(28), borderRadius: U(10), background: last ? `linear-gradient(90deg, ${ACC_COLOR}, #FDE68A)` : "linear-gradient(90deg, #475569, #94A3B8)", boxShadow: last && on ? `0 0 ${U(30)} ${ACC_COLOR}` : "none", transformOrigin: "left", transform: on ? "scaleX(1)" : "scaleX(0)", transition: "transform 0.28s cubic-bezier(.2,.7,.2,1)", ...(last && on ? { ["--acc-from" as string]: `${accEras[i - 1].w}%`, ["--acc-to" as string]: `${e.w}%`, ["--acc-ring" as string]: `${ACC_COLOR}CC`, animation: `accShrink ${accDur(1.1)} cubic-bezier(.6,0,.2,1) both, accRing ${accDur(0.8)} ease-out ${accDur(1.1)} 1` } : {}) }} />
                <span style={{ fontSize: U(34), fontWeight: 700, color: last ? ACC_COLOR : "#FFFFFF", whiteSpace: "nowrap" }}>{e.ship}</span>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: U(30), flex: 1 }}>
        {shown > 0 && !ai && <p key={shown} className="bolt-anim" style={{ ...accIn(), margin: 0, fontSize: U(32), color: "#E2EAF2", lineHeight: 1.4, maxWidth: U(1500), borderLeft: `${U(6)} solid ${shown === accEras.length ? ACC_COLOR : "#94A3B8"}`, paddingLeft: U(24) }}>{accEras[shown - 1].detail}</p>}
        {ai && <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: U(18) }}>
          {accInflections.map((f, k) => (
            <div key={f.when} className="bolt-anim" style={{ ...accIn(k * 0.06), borderRadius: U(16), padding: U(22), border: `${U(2)} solid ${ACC_COLOR}88`, background: `${ACC_COLOR}12` }}>
              <p style={{ margin: 0, fontFamily: MONO, fontSize: U(24), fontWeight: 700, color: ACC_COLOR }}>{f.when}</p>
              <p style={{ margin: `${U(8)} 0 0`, fontSize: U(28), color: "#FFFFFF", lineHeight: 1.3 }}>{f.text}</p>
            </div>
          ))}
        </div>}
      </div>
    </div>
  );
}

// ---------------- 2.3 THE TURN ----------------
const accStats = [
  { big: "88%", n: 88, text: "of organizations use AI in at least one business function", src: "McKinsey & Company, The State of AI in 2025 (Nov 2025). Global survey, 1,993 participants, June 25–July 29, 2025" },
  { big: "~1 in 3", text: "have begun to scale AI across the enterprise", src: "McKinsey & Company, The State of AI in 2025 (Nov 2025). Global survey, 1,993 participants, June 25–July 29, 2025" },
  { big: "25%", n: 25, text: "have moved 40% or more of their AI experiments into production", src: "Deloitte, The State of AI in the Enterprise (2026). Survey of 3,235 leaders, Aug–Sep 2025" },
];
function AccTurn() {
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", justifyContent: "center" }}>
      <h1 className="bolt-anim" style={{ ...accIn(), margin: 0, fontSize: U(76), fontWeight: 700, color: "#FFFFFF", letterSpacing: -1.5, lineHeight: 1.1 }}>{"When building accelerates, innovation is unlocked, "}<span style={{ color: ACC_COLOR }}>{"and solutions reach practices faster."}</span></h1>
      <p style={{ margin: `${U(36)} 0 ${U(18)}`, fontFamily: MONO, fontSize: U(22), letterSpacing: 2, color: "#E2EAF2" }}>{"LEADERS REPORT"}</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: U(24) }}>
        {accStats.map((st, i) => (
          <div key={st.big} className="bolt-anim" style={{ ...accIn(0.05 + i * 0.15), borderRadius: U(18), padding: U(28), border: `${U(2)} solid rgba(226,234,242,0.35)`, background: "rgba(16,34,66,0.7)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: U(20) }}>
              <p style={{ margin: 0, fontSize: U(100), fontWeight: 700, color: ACC_COLOR, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{st.n !== undefined ? <AccNum to={st.n} from={0} duration={0.9} delay={0.15 + i * 0.15} fmt={(n) => Math.round(n) + "%"} /> : st.big}</p>
              {st.n === undefined && <span aria-hidden="true" style={{ display: "flex", gap: U(10) }}>{[0, 1, 2].map((d) => <span key={d} className="bolt-anim" style={{ width: U(26), height: U(26), borderRadius: "50%", border: `${U(3)} solid ${ACC_COLOR}`, background: d === 0 ? ACC_COLOR : "transparent", animation: d === 0 ? `boltPop ${accDur(0.45)} ease-out ${accDur(0.5 + i * 0.15)} both` : undefined }} />)}</span>}
            </div>
            <p style={{ margin: `${U(12)} 0 ${U(14)}`, fontSize: U(30), color: "#FFFFFF", lineHeight: 1.3 }}>{st.text}</p>
            <p style={{ margin: 0, fontSize: U(18), color: "#E2EAF2", lineHeight: 1.4 }}>{st.src}</p>
          </div>
        ))}
      </div>
      <p className="bolt-anim" style={{ ...accIn(0.2), margin: `${U(44)} 0 0`, fontSize: U(44), fontWeight: 700, color: "#FFFFFF" }}>{"As AI adoption grows, "}<span style={{ color: ACC_COLOR }}>{"the efficiency gains compound."}</span></p>
    </div>
  );
}

// ---------------- 2.3a INTENT + 2.3b DATA HUB (site components, fitted to the stage) ----------------
// Renders px-sized site components at a fixed design width and scales them to fit the slide area
function AccFit({ w = 1240, children }: { w?: number; children: React.ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(1);
  useEffect(() => {
    const o = outer.current, i = inner.current;
    if (!o || !i || typeof ResizeObserver === "undefined") return;
    const fit = () => { const kw = o.clientWidth / w; const kh = i.scrollHeight ? o.clientHeight / i.scrollHeight : kw; setK(Math.min(kw, kh)); };
    const ro = new ResizeObserver(fit);
    ro.observe(o);
    ro.observe(i);
    fit();
    return () => ro.disconnect();
  }, [w]);
  return (
    <div ref={outer} style={{ flex: 1, minHeight: 0, position: "relative" }}>
      <div ref={inner} style={{ position: "absolute", top: 0, left: "50%", width: w, transform: `translateX(-50%) scale(${k})`, transformOrigin: "top center" }}>{children}</div>
    </div>
  );
}
function AccIntent() {
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <h1 className="bolt-anim" style={{ ...accIn(), margin: `0 0 ${U(24)}`, fontSize: U(64), fontWeight: 700, color: "#FFFFFF", letterSpacing: -1 }}>{"An AI platform for accelerated solution delivery"}</h1>
      <AccFit><DpIntentDemo autoStart big stage labels={{ heading: "Build applications and connect data faster", layer: "Intent layer", app: "Build translates intent into", data: "Data translates intent into" }} /></AccFit>
    </div>
  );
}
function AccHub() {
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <h1 className="bolt-anim" style={{ ...accIn(), margin: `0 0 ${U(16)}`, fontSize: U(64), fontWeight: 700, color: "#FFFFFF", letterSpacing: -1 }}>{"One data platform for every area of your practice"}</h1>
      <AccFit><DpDomainHub big hideDetail stage /></AccFit>
    </div>
  );
}

// ---------------- 2.3 PLATFORM: build + data in one view ----------------
// One request types in, the intent layer lights, then application capabilities and the practice data domains connect.
const ACC_PF = { start: 400, char: 12, layer: 300, first: 350, buildGap: 180, dataGap: 140, done: 400 };
const accPfTypeEnd = ACC_PF.start + DP_PROMPT.length * ACC_PF.char;
const accPfLayer = accPfTypeEnd + ACC_PF.layer;
const accPfBuildAt = (i: number) => accPfLayer + ACC_PF.first + i * ACC_PF.buildGap;
const accPfDataAt = (j: number) => accPfLayer + ACC_PF.first + j * ACC_PF.dataGap;
const accPfDone = Math.max(accPfBuildAt(dpAppOutputs.length - 1), accPfDataAt(dataLayer.length - 1)) + ACC_PF.done;
const accGlyph = (kind: BoltGlyph, n: number, color: string) => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" style={{ width: U(n), height: U(n), flexShrink: 0 }}><path d={BOLT_GLYPHS[kind]} fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
function AccPlatform() {
  const [e, setE] = useState(0);
  useEffect(() => {
    if (prefersReducedMotion()) { setE(Number.MAX_SAFE_INTEGER); return; }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => { const v = (now - t0) / ACC_MOTION; setE(v); if (v < accPfDone + 600) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  const typing = e >= ACC_PF.start && e < accPfTypeEnd;
  const typed = DP_PROMPT.slice(0, Math.max(0, Math.min(DP_PROMPT.length, Math.floor((e - ACC_PF.start) / ACC_PF.char))));
  const layerOn = e >= accPfLayer;
  const buildOn = e >= accPfBuildAt(0);
  const dataOn = e >= accPfDataAt(0);
  const done = e >= accPfDone;
  const pop = (on: boolean): React.CSSProperties => (on ? { animation: `boltPop ${accDur(0.35)} ease-out both` } : {});
  const panel = (on: boolean, color: string): React.CSSProperties => ({ borderRadius: U(20), padding: `${U(24)} ${U(28)}`, border: `${U(2)} solid ${on ? color : "rgba(226,234,242,0.2)"}`, background: on ? `linear-gradient(180deg, ${color}1F, rgba(16,34,66,0.75) 70%)` : "rgba(16,34,66,0.6)", boxShadow: on ? `0 0 ${U(36)} ${color}33` : "none", transition: "all 0.4s ease", display: "flex", flexDirection: "column", minHeight: 0 });
  const head = (kind: BoltGlyph, color: string, title: string, sub: string) => (
    <div style={{ marginBottom: U(18) }}>
      <div style={{ display: "flex", alignItems: "center", gap: U(14) }}>{accGlyph(kind, 38, color)}<span style={{ fontSize: U(40), fontWeight: 700, color: "#FFFFFF" }}>{title}</span></div>
      <p style={{ margin: `${U(6)} 0 0`, fontSize: U(26), color: "#E2EAF2" }}>{sub}</p>
    </div>
  );
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <h1 className="bolt-anim" style={{ ...accIn(), margin: 0, fontSize: U(64), fontWeight: 700, color: "#FFFFFF", letterSpacing: -1 }}>{"An AI platform for accelerated solution delivery"}</h1>
      <p className="bolt-anim" style={{ ...accIn(0.05), margin: `${U(6)} 0 ${U(22)}`, fontSize: U(32), color: "#E2EAF2" }}>{"Build applications and connect data faster"}</p>
      <div style={{ background: "#050D1C", border: `${U(2)} solid rgba(226,234,242,0.2)`, borderRadius: U(16), padding: `${U(18)} ${U(24)}`, fontFamily: MONO, fontSize: U(26), lineHeight: 1.55, color: "#FFFFFF", minHeight: U(120) }}>
        <span style={{ color: DP_COLOR, fontWeight: 700 }}>{"> "}</span>{typed}
        {typing && <span className="bolt-anim" style={{ display: "inline-block", width: U(12), height: "1.05em", verticalAlign: "text-bottom", background: DP_COLOR, marginLeft: U(3), animation: "boltBlink 1s steps(1) infinite" }} />}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", gap: U(18), margin: `${U(18)} 0` }}>
        <span style={{ height: U(3), borderRadius: U(2), background: buildOn ? BOLT_COLOR : "rgba(226,234,242,0.15)", transition: "background 0.4s ease" }} />
        <span style={{ display: "inline-flex", alignItems: "center", gap: U(12), padding: `${U(12)} ${U(28)}`, borderRadius: U(999), fontSize: U(30), fontWeight: 700, color: "#FFFFFF", border: `${U(2)} solid ${layerOn ? BOLT_COLOR : "rgba(226,234,242,0.3)"}`, background: layerOn ? "rgba(45,212,191,0.18)" : "rgba(16,34,66,0.6)", boxShadow: layerOn ? `0 0 ${U(30)} rgba(45,212,191,0.45)` : "none", transition: "all 0.35s ease" }}>{accGlyph("bolt", 30, layerOn ? BOLT_COLOR : "#7F93AE")}{"Intent layer"}</span>
        <span style={{ height: U(3), borderRadius: U(2), background: dataOn ? DP_COLOR : "rgba(226,234,242,0.15)", transition: "background 0.4s ease" }} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "0.82fr 1.18fr", gap: U(24), flex: 1, minHeight: 0 }}>
        <div style={panel(buildOn, BOLT_COLOR)}>
          {head("app", BOLT_COLOR, "Build", "Turns the request into a working application")}
          <div style={{ display: "flex", flexWrap: "wrap", gap: U(12), alignContent: "flex-start" }}>
            {dpAppOutputs.map((it, i) => { const on = e >= accPfBuildAt(i); return (
              <span key={it} className="bolt-anim" style={{ display: "inline-flex", alignItems: "center", gap: U(8), padding: `${U(10)} ${U(20)}`, borderRadius: U(999), fontSize: U(26), fontWeight: 600, color: on ? "#FFFFFF" : "#7F93AE", border: `${U(2)} solid ${on ? BOLT_COLOR : "rgba(226,234,242,0.2)"}`, background: on ? "rgba(45,212,191,0.16)" : "transparent", ...pop(on) }}>{on && accGlyph("check", 22, BOLT_COLOR)}{it}</span>
            ); })}
          </div>
        </div>
        <div style={panel(dataOn, DP_COLOR)}>
          {head("db", DP_COLOR, "Data", "Connects it to governed data across your practice")}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: U(12) }}>
            {dataLayer.map((d, j) => { const on = e >= accPfDataAt(j); return (
              <span key={d.id} className="bolt-anim" style={{ display: "flex", alignItems: "center", gap: U(12), padding: `${U(12)} ${U(18)}`, borderRadius: U(12), fontSize: U(26), fontWeight: 700, color: on ? "#FFFFFF" : "#7F93AE", border: `${U(2)} solid ${on ? d.color : "rgba(226,234,242,0.2)"}`, background: on ? `${d.color}22` : "transparent", ...pop(on) }}><span aria-hidden="true" style={{ width: U(12), height: U(12), borderRadius: "50%", background: on ? d.color : "#475569", flexShrink: 0 }} />{d.title}</span>
            ); })}
          </div>
        </div>
      </div>
      <p style={{ margin: `${U(16)} 0 0`, fontSize: U(30), fontWeight: 700, color: DP_COLOR, opacity: done ? 1 : 0, transition: "opacity 0.4s ease" }}>{"One request. The application and its governed data arrive together, with controls already applied."}</p>
    </div>
  );
}

// ---------------- 2.4 QUESTION CARDS ----------------
const accQuestions = [
  { q: "Will I get paid, and how much?", tools: [["ira", "IRA Part B economic model"], ["titan", "Titan"]] },
  { q: "Are we keeping our patients?", tools: [["retentioniq", "RetentionIQ"]] },
  { q: "How is our partnership performing?", tools: [["practice", ACC_PRACTICE_NAME]] },
  { q: "Where should we grow?", tools: [["meridian", "Meridian"]] },
];
function AccQuestions() {
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", justifyContent: "center" }}>
      <h1 style={{ margin: `0 0 ${U(40)}`, fontSize: U(64), fontWeight: 700, color: "#FFFFFF" }}>{"Four questions every practice asks"}</h1>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: U(26) }}>
        {accQuestions.map((x, i) => (
          <div key={x.q} className="bolt-anim" style={{ ...accIn(i * 0.07), borderRadius: U(20), padding: U(32), border: `${U(2)} solid ${ACC_PRODUCT_COLORS[x.tools[0][0]]}AA`, background: `linear-gradient(160deg, ${ACC_PRODUCT_COLORS[x.tools[0][0]]}22, rgba(16,34,66,0.75) 60%)` }}>
            <p style={{ margin: 0, fontFamily: MONO, fontSize: U(24), color: "#E2EAF2" }}>{"0" + (i + 1)}</p>
            <p style={{ margin: `${U(8)} 0 ${U(22)}`, fontSize: U(44), fontWeight: 700, color: "#FFFFFF", lineHeight: 1.15 }}>{"“" + x.q + "”"}</p>
            <div style={{ display: "flex", gap: U(14), flexWrap: "wrap" }}>{x.tools.map(([id, name]) => <span key={id} style={{ display: "inline-flex", alignItems: "center", gap: U(12), fontSize: U(28), fontWeight: 700, color: ACC_PRODUCT_COLORS[id] }}>{"→ " + name}<AccChip product={id} /></span>)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------- 2.5 IRA PART B ECONOMIC MODEL ----------------
// Keytruda-like preset: ratios from part-b-mfp-model-v2.jsx (WAC/ASP/acquisition, MFP 40% off WAC), scaled to ASP $15,000
const IRA_DRUG = { wac: 1570000, asp: 1500000, acq: 1460000 };
const IRA_BEATS: IraBasis[] = ["actual", "asp"];
const IRA_SCEN: Record<string, { name: string; sub: string }> = {
  A: { name: "Status quo", sub: "No negotiation" },
  B: { name: "Prospective", sub: "Practice buys at MFP" },
  C: { name: "Retrospective refund", sub: "Buys at cost, refunded later" },
  D: { name: "H.R. 4299", sub: "Pending legislation" },
};
function AccIra({ beat }: { beat: number }) {
  const [basis, setBasis] = useState<IraBasis>(IRA_BEATS[Math.min(beat, IRA_BEATS.length - 1)]);
  const [disc, setDisc] = useState(40);
  const [days, setDays] = useState(40);
  useEffect(() => { setBasis(IRA_BEATS[Math.min(beat, IRA_BEATS.length - 1)]); }, [beat]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "b" || e.key === "B") setBasis((b) => b === "actual" ? "wac" : b === "wac" ? "asp" : "actual"); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const mfp = Math.round((IRA_DRUG.wac * (100 - disc)) / 100);
  const cards = iraModel({ ...IRA_DRUG, mfp, basis });
  const c = ACC_PRODUCT_COLORS.ira;
  const dollars = (cents: number) => `${cents < 0 ? "-" : ""}$${Math.round(Math.abs(cents) / 100).toLocaleString("en-US")}`;
  const pill = (on: boolean): React.CSSProperties => ({ fontFamily: "inherit", fontSize: U(24), fontWeight: 700, padding: `${U(6)} ${U(18)}`, borderRadius: U(10), cursor: "pointer", border: `${U(2)} solid ${on ? c : "rgba(226,234,242,0.4)"}`, background: on ? `${c}33` : "transparent", color: "#FFFFFF", transition: "all 0.25s ease" });
  const lbl: React.CSSProperties = { fontSize: U(24), color: "#E2EAF2", whiteSpace: "nowrap" };
  const val: React.CSSProperties = { fontFamily: MONO, fontSize: U(26), fontWeight: 700, color: "#FFFFFF", whiteSpace: "nowrap" };
  const step = (label: string, v: string, dec: () => void, inc: () => void) => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: U(10) }}>
      <span style={lbl}>{label}</span>
      <button type="button" aria-label={"Lower " + label} onClick={dec} style={pill(false)}>{"−"}</button>
      <span style={{ ...val, minWidth: U(110), textAlign: "center" }}>{v}</span>
      <button type="button" aria-label={"Raise " + label} onClick={inc} style={pill(false)}>{"+"}</button>
    </span>
  );
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <AccHeader product="ira" name="IRA Part B economic model" problem="From 2028, Medicare pays the negotiated price plus 6%, not ASP plus 6%. Margins shrink, and the rules aren't final." does="Compares cost, Medicare payment and margin per dose by path, drug and refund formula." />
      <div style={{ display: "flex", gap: U(26), alignItems: "center", marginBottom: U(12) }}>
        <span style={{ fontSize: U(30), fontWeight: 700, color: "#FFFFFF", whiteSpace: "nowrap" }}>{"Keytruda"}</span>
        <span style={lbl}>{"WAC "}<span style={val}>{"$15,700"}</span></span>
        <span style={lbl}>{"ASP "}<span style={val}>{"$15,000"}</span></span>
        <span style={lbl}>{"Cost "}<span style={val}>{"$14,600"}</span></span>
        <span style={lbl}>{"MFP "}<span key={mfp} className="bolt-anim" style={{ ...val, ...accIn() }}>{dollars(mfp)}</span></span>
      </div>
      <div style={{ display: "flex", gap: U(30), alignItems: "center", marginBottom: U(32) }}>
        {step("MFP discount", disc + "% off WAC", () => setDisc((d) => Math.max(20, d - 5)), () => setDisc((d) => Math.min(80, d + 5)))}
        {step("Avg. days to get paid", days + " days", () => setDays((d) => Math.max(14, d - 5)), () => setDays((d) => Math.min(120, d + 5)))}
        <span style={{ flex: 1 }} />
        <span style={lbl}>{"Refund based on"}</span>
        <button type="button" aria-pressed={basis === "actual"} onClick={() => setBasis("actual")} style={pill(basis === "actual")}>{"Avg. cost"}</button>
        <button type="button" aria-pressed={basis === "wac"} onClick={() => setBasis("wac")} style={pill(basis === "wac")}>{"WAC"}</button>
        <button type="button" aria-pressed={basis === "asp"} onClick={() => setBasis("asp")} style={pill(basis === "asp")}>{"ASP"}</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: U(18), flex: 1, minHeight: 0 }}>
        {cards.map((k) => {
          const bad = k.underwater;
          const edge = bad ? "#EF4444" : k.id === "A" ? "rgba(226,234,242,0.45)" : c;
          const live = k.id === "C";
          const rows: string[][] = [["Cost", dollars(k.practicePays)], ["Medicare pays", dollars(k.medicarePays)]];
          if (k.id === "C") rows.push(["Refund", dollars(k.extra)], ["Refund arrives", "~" + days + " days"]);
          if (k.id === "D") rows.push(["Rebate to CMS", dollars(k.extra)]);
          return (
            <div key={k.id} style={{ position: "relative", borderRadius: U(18), padding: U(22), border: `${U(bad ? 3 : live ? 4 : 2)} solid ${edge}`, background: bad ? "rgba(239,68,68,0.14)" : live ? `linear-gradient(180deg, ${c}40, ${c}12)` : "rgba(16,34,66,0.75)", boxShadow: live ? `0 0 ${U(44)} ${bad ? "#EF4444" : c}66` : "none", transform: live ? `translateY(${U(-10)})` : "none", display: "flex", flexDirection: "column", transition: "all 0.25s ease" }}>
              {live && <span style={{ position: "absolute", top: U(-20), left: U(20), fontFamily: MONO, fontSize: U(20), fontWeight: 700, letterSpacing: 1, color: "#0B1A33", background: c, borderRadius: U(8), padding: `${U(3)} ${U(12)}` }}>{"BASE CASE"}</span>}
              {live && <span key={"ring" + basis + disc} aria-hidden="true" className="bolt-anim" style={{ position: "absolute", inset: 0, borderRadius: U(18), pointerEvents: "none", ["--acc-ring" as string]: `${c}CC`, animation: `accRing ${accDur(0.8)} ease-out 1` }} />}
              <p style={{ margin: 0, fontSize: U(30), fontWeight: 700, color: "#FFFFFF", whiteSpace: "nowrap" }}>{k.id + " · " + IRA_SCEN[k.id].name}</p>
              <p style={{ margin: `${U(2)} 0 ${U(12)}`, fontSize: U(22), color: "#E2EAF2" }}>{IRA_SCEN[k.id].sub}</p>
              {rows.map(([l, v]) => (
                <div key={l} style={{ display: "flex", justifyContent: "space-between", gap: U(10), fontSize: U(24), color: "#E2EAF2", padding: `${U(5)} 0`, borderBottom: `${U(1)} solid rgba(226,234,242,0.15)` }}><span>{l}</span><span key={v} className="bolt-anim" style={{ ...accIn(), fontFamily: MONO, color: "#FFFFFF" }}>{v}</span></div>
              ))}
              <span style={{ flex: 1 }} />
              <p style={{ margin: 0, fontSize: U(20), fontFamily: MONO, letterSpacing: 1, color: "#E2EAF2" }}>{"DELTA / DOSE"}</p>
              <p style={{ margin: 0, fontSize: U(88), fontWeight: 700, lineHeight: 1, color: bad ? "#F87171" : "#FFFFFF", fontFamily: MONO, letterSpacing: -3 }}><AccNum to={k.margin} duration={0.7} fmt={(n) => dollars(n)} /></p>
              {bad && <p style={{ margin: `${U(6)} 0 0`, fontSize: U(24), fontWeight: 700, color: "#F87171" }}>{"Underwater"}</p>}
            </div>
          );
        })}
      </div>
      <p style={{ margin: `${U(12)} 0 0`, fontSize: U(20), color: "#E2EAF2" }}>{"WAC: list price · ASP: average sales price · MFP: maximum fair price, set by negotiation · Delta: Medicare payment plus any refund, minus cost · Starts Jan 1, 2028 (IRA §11001) · Illustrative approximation, not actual prices; Keytruda's selection is a forecast"}</p>
    </div>
  );
}

// ---------------- 2.6 TITAN ----------------
const accTitanChanges = [
  { payer: "Northwind Health Plan", hl: ["long-acting G-CSF", "preferred biosimilar", "documented trial and failure", null], doc: "Section 4.2 (revised). Reference long-acting G-CSF products require documented trial and failure of a preferred biosimilar unless a clinical exception applies.", rule: [["Drug class", "Long-acting G-CSF"], ["Preferred", "Biosimilar products"], ["Step therapy", "Required before reference product"], ["Effective", "First of next month"]] },
  { payer: "Lakeshore Mutual", hl: ["Trastuzumab", "biosimilars listed in Appendix C", "reference product requires prior authorization", null], doc: "Trastuzumab policy update. Preferred agents are the biosimilars listed in Appendix C. The reference product requires prior authorization.", rule: [["Drug class", "Trastuzumab"], ["Preferred", "Listed biosimilars"], ["Prior authorization", "Reference product only"], ["Effective", "Next quarter"]] },
];
// Each rule field lights up the phrase it came from, in field order (null = no matching phrase in the text)
const ACC_TITAN_T = { mark: 0.45, row: 0.6, gap: 0.2 };
function accMarkDoc(doc: string, hl: (string | null)[], c: string) {
  const hits = hl.map((h, i) => (h ? { i, at: doc.indexOf(h), len: h.length } : null)).filter((x): x is { i: number; at: number; len: number } => !!x && x.at >= 0).sort((a, b) => a.at - b.at);
  const out: React.ReactNode[] = [];
  let pos = 0;
  hits.forEach((h) => {
    if (h.at < pos) return;
    out.push(doc.slice(pos, h.at));
    out.push(<span key={h.i} className="bolt-anim" style={{ borderRadius: U(4), backgroundColor: `${c}55`, color: "#FFFFFF", ["--acc-mark" as string]: `${c}55`, animation: `accMark ${accDur(0.3)} ease-out ${accDur(ACC_TITAN_T.mark + h.i * ACC_TITAN_T.gap)} both` }}>{doc.slice(h.at, h.at + h.len)}</span>);
    pos = h.at + h.len;
  });
  out.push(doc.slice(pos));
  return out;
}
function AccTitan({ beat }: { beat: number }) {
  const done = Math.min(beat, accTitanChanges.length);
  const cur = accTitanChanges[Math.min(Math.max(done - 1, 0), accTitanChanges.length - 1)];
  const c = ACC_PRODUCT_COLORS.titan;
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <AccHeader product="titan" name="Titan" problem="Payer policies are checked by hand each quarter. Mid-quarter changes get missed, causing denials and delays." does="Monitors payer policies continuously and turns each change into structured rules, linked to the source." />
      <div style={{ display: "grid", gridTemplateColumns: "1.15fr auto 1fr", gap: U(24), alignItems: "stretch", flex: 1 }}>
        <div style={{ borderRadius: U(18), padding: U(24), border: `${U(2)} solid rgba(226,234,242,0.35)`, background: "#071226", position: "relative", overflow: "hidden" }}>
          <p style={{ margin: 0, fontFamily: MONO, fontSize: U(22), fontWeight: 700, color: "#E2EAF2" }}>{"POLICY CHANGE DETECTED · " + cur.payer.toUpperCase()}</p>
          <p key={cur.payer} className="bolt-anim" style={{ ...accIn(), margin: `${U(16)} 0 0`, fontFamily: MONO, fontSize: U(28), color: "#E2EAF2", lineHeight: 1.5 }}>{done > 0 ? accMarkDoc(cur.doc, cur.hl, c) : cur.doc}</p>
          {done > 0 && <span key={"scan" + done} aria-hidden="true" className="bolt-anim" style={{ position: "absolute", left: 0, right: 0, height: U(70), background: `linear-gradient(transparent, ${c}44, transparent)`, animation: `titanScan ${accDur(0.9)} ease-in-out 1 both` }} />}
        </div>
        <span aria-hidden="true" style={{ alignSelf: "center", fontSize: U(60), color: done ? c : "#475569" }}>{"→"}</span>
        <div key={"rule" + done} className="bolt-anim" style={{ ...accIn(0), borderRadius: U(18), padding: U(24), border: `${U(2)} solid ${done ? c : "rgba(226,234,242,0.25)"}`, background: done ? `${c}14` : "rgba(16,34,66,0.5)" }}>
          <p style={{ margin: `0 0 ${U(14)}`, fontFamily: MONO, fontSize: U(22), fontWeight: 700, color: done ? c : "#E2EAF2" }}>{"STRUCTURED RULE"}</p>
          {done ? cur.rule.map(([k, v], j) => <div key={k} className="bolt-anim" style={{ ...accIn(ACC_TITAN_T.row + j * ACC_TITAN_T.gap), display: "grid", gridTemplateColumns: `${U(260)} 1fr`, gap: U(12), padding: `${U(8)} 0`, borderBottom: `${U(1)} solid rgba(226,234,242,0.15)` }}><span style={{ fontSize: U(24), color: "#E2EAF2" }}>{k}</span><span style={{ fontSize: U(28), fontWeight: 700, color: "#FFFFFF" }}>{v}</span></div>) : <p style={{ margin: 0, fontSize: U(28), color: "#E2EAF2" }}>{"Waiting for the next change…"}</p>}
        </div>
      </div>
      <div style={{ display: "flex", gap: U(14), marginTop: U(20), alignItems: "center", flexWrap: "wrap" }}>
        {accTitanChanges.map((t, i) => <span key={t.payer} style={{ fontSize: U(24), fontWeight: 600, padding: `${U(6)} ${U(16)}`, borderRadius: U(999), border: `${U(2)} solid ${i < done ? c : "rgba(226,234,242,0.3)"}`, color: i < done ? "#FFFFFF" : "#E2EAF2", background: i < done ? `${c}26` : "transparent" }}>{(i < done ? "✓ " : "") + t.payer}</span>)}
        <span style={{ flex: 1 }} />
        <span style={{ fontSize: U(20), color: "#E2EAF2" }}>{"Fictional payers · pre-built animation"}</span>
      </div>
      <p style={{ margin: `${U(16)} 0 0`, fontSize: U(30), color: "#FFFFFF", fontWeight: 600 }}>{"The AI reads the policy document the way a person would, and pulls out the rules that matter."}</p>
    </div>
  );
}

// ---------------- 2.7 MERIDIAN ----------------
const accDomains = [{ k: "demand", n: "Demand Signal", c: "#60A5FA" }, { k: "access", n: "Access Gap", c: "#FBBF24" }, { k: "comp", n: "Competitive Density (inverted)", c: "#F472B6" }, { k: "fin", n: "Financial Viability", c: "#34D399" }] as const;
const accZips = [
  { z: "ZIP A", s: [90, 40, 50, 60] }, { z: "ZIP B", s: [55, 90, 70, 50] }, { z: "ZIP C", s: [70, 70, 60, 70] }, { z: "ZIP D", s: [40, 95, 80, 40] }, { z: "ZIP E", s: [85, 50, 30, 80] },
  { z: "ZIP F", s: [60, 60, 90, 55] }, { z: "ZIP G", s: [75, 35, 40, 90] }, { z: "ZIP H", s: [50, 80, 55, 65] }, { z: "ZIP I", s: [95, 30, 45, 50] }, { z: "ZIP J", s: [45, 65, 75, 75] },
];
const accWeightSets = [{ n: "Product defaults", w: [35, 30, 20, 15] }, { n: "Demand first", w: [55, 20, 15, 10] }, { n: "Product defaults", w: [35, 30, 20, 15] }];
function AccMeridian({ beat }: { beat: number }) {
  const set = accWeightSets[Math.min(beat, accWeightSets.length - 1)];
  const scored = accZips.map((z) => ({ ...z, score: Math.round(z.s.reduce((t, v, i) => t + v * set.w[i], 0) / 100) })).sort((a, b) => b.score - a.score);
  const rank: Record<string, number> = {};
  scored.forEach((z, i) => { rank[z.z] = i; });
  const c = ACC_PRODUCT_COLORS.meridian;
  const lo = scored[scored.length - 1].score, hi = scored[0].score;
  const heat = (s: number) => { const t = hi === lo ? 1 : (s - lo) / (hi - lo); return `hsl(${Math.round(250 - t * 225)}, 78%, ${Math.round(30 + t * 14)}%)`; };
  const report = beat >= accWeightSets.length - 1;
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <AccHeader product="meridian" name="Meridian" problem="Site decisions take months of manual market analysis." does="Scores ~2,500 ZIPs on four adjustable factors, with drive times and AI-written market reports." />
      <div style={{ display: "grid", gridTemplateColumns: "0.9fr 1.1fr", gap: U(30), flex: 1 }}>
        <div>
          <p style={{ margin: `0 0 ${U(14)}`, fontFamily: MONO, fontSize: U(22), fontWeight: 700, color: c }}>{"WEIGHTS · " + set.n.toUpperCase()}</p>
          {accDomains.map((d, i) => (
            <div key={d.k} style={{ marginBottom: U(18) }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: U(28), color: "#FFFFFF" }}><span>{d.n}</span><span style={{ fontFamily: MONO, fontWeight: 700, color: d.c }}>{set.w[i] + "%"}</span></div>
              <div style={{ height: U(18), borderRadius: U(9), background: "rgba(226,234,242,0.12)", marginTop: U(8) }}><div style={{ height: "100%", width: `${set.w[i]}%`, borderRadius: U(9), background: d.c, transition: "width 0.28s ease" }} /></div>
            </div>
          ))}
          <p style={{ margin: `${U(10)} 0 0`, fontSize: U(24), color: "#E2EAF2", lineHeight: 1.4 }}>{"Fewer competitors means more opportunity, so competitive density counts in reverse."}</p>
        </div>
        <div style={{ position: "relative" }}>
          {report ? (
            <div className="bolt-anim" style={{ ...accIn(), height: "100%", borderRadius: U(18), padding: U(28), border: `${U(2)} solid ${c}`, background: `${c}14` }}>
              <AccIllustrative text={"Illustrative report \u2014 generated in advance"} />
              <p style={{ margin: `${U(18)} 0 ${U(10)}`, fontSize: U(34), fontWeight: 700, color: "#FFFFFF" }}>{"Market report · " + scored[0].z}</p>
              <p style={{ margin: 0, fontSize: U(28), color: "#E2EAF2", lineHeight: 1.5 }}>{scored[0].z + " ranks first on a balance of demand and access. Projected cancer incidence is above the regional median, the nearest infusion site is a long drive by road, and the payer mix supports a new site. Recommendation: investigate a satellite location; model cannibalization against existing sites before committing."}</p>
            </div>
          ) : (
            <div style={{ position: "relative", height: U(10 * 56) }}>
              {accZips.map((z) => {
                const r = rank[z.z];
                const sc = scored[r].score;
                return (
                  <div key={z.z} style={{ position: "absolute", left: 0, right: 0, top: U(r * 56), height: U(48), display: "grid", gridTemplateColumns: `${U(70)} ${U(150)} 1fr ${U(90)}`, alignItems: "center", gap: U(14), borderRadius: U(10), padding: `0 ${U(14)}`, background: heat(sc), border: r === 0 ? `${U(3)} solid #FFFFFF` : `${U(2)} solid transparent`, transition: "top 0.6s cubic-bezier(.4,0,.2,1), background 0.4s ease" }}>
                    <span style={{ fontFamily: MONO, fontSize: U(24), color: "#FFFFFF" }}>{"#" + (r + 1)}</span>
                    <span style={{ fontSize: U(28), fontWeight: 700, color: "#FFFFFF" }}>{z.z}</span>
                    <span style={{ height: U(10), borderRadius: U(5), background: "rgba(255,255,255,0.25)" }}><span style={{ display: "block", height: "100%", width: `${sc}%`, borderRadius: U(5), background: "#FFFFFF", transition: "width 0.4s ease" }} /></span>
                    <span style={{ fontFamily: MONO, fontSize: U(30), fontWeight: 700, color: "#FFFFFF", textAlign: "right" }}>{sc}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
      <p style={{ margin: `${U(14)} 0 0`, fontSize: U(30), fontWeight: 600, color: "#FFFFFF" }}>{"Months of market analysis become a 30-second market report."}<span style={{ fontWeight: 400, fontSize: U(20), color: "#E2EAF2" }}>{"   Synthetic ZIPs · product scope: ~2,500 ZIPs in FL, AL, GA, SC, NC, MS"}</span></p>
    </div>
  );
}

// ---------------- 2.9 RETENTIONIQ ----------------
const accRiqFactors = ["Overdue for injection", "No next visit booked", "Missed last visit", "Lengthening interval"];
const accRiqPatients = [
  { id: "RX-1042", init: "J.M.", f: 0, od: 21 }, { id: "RX-1187", init: "A.T.", f: 0, od: 16 }, { id: "RX-1203", init: "L.K.", f: 0, od: 9 },
  { id: "RX-1311", init: "D.P.", f: 1, od: 12 }, { id: "RX-1350", init: "S.R.", f: 1, od: 7 }, { id: "RX-1422", init: "M.B.", f: 2, od: 14 }, { id: "RX-1478", init: "C.W.", f: 2, od: 6 }, { id: "RX-1519", init: "E.H.", f: 3, od: 5 },
];
function AccRetention({ beat }: { beat: number }) {
  const c = ACC_PRODUCT_COLORS.retentioniq;
  const factor = beat >= 1 ? 0 : null;
  const saved = beat >= 2;
  const remaining = accRiqPatients.filter((p) => !(saved && p.id === "RX-1042"));
  const list = remaining.filter((p) => factor === null || p.f === factor).sort((a, b) => b.od - a.od);
  const openId = saved ? "RX-1187" : beat >= 1 ? "RX-1042" : null;
  const open = accRiqPatients.find((p) => p.id === openId) || null;
  const exiting = saved && !prefersReducedMotion() ? accRiqPatients.find((p) => p.id === "RX-1042") : undefined;
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <AccHeader product="retentioniq" name="RetentionIQ" problem="A missed treatment window is a gap in care, and staff often find out too late." does="Flags patients falling behind, shows why, and helps staff reach them and log the outcome." />
      <div role="note" style={{ display: "flex", alignItems: "center", gap: U(12), padding: `${U(10)} ${U(18)}`, borderRadius: U(10), border: `${U(2)} solid #93C5FD`, background: "rgba(147,197,253,0.12)", fontSize: U(24), fontWeight: 700, color: "#DBEAFE", marginBottom: U(16) }}>{"Illustrative — no real patient data. Initials and synthetic IDs only."}</div>
      <div style={{ display: "flex", gap: U(12), flexWrap: "wrap", marginBottom: U(16) }}>
        {accRiqFactors.map((f, i) => { const on = factor === i; const n = remaining.filter((p) => p.f === i).length; return (
          <span key={f} style={{ display: "inline-flex", alignItems: "center", gap: U(12), fontSize: U(26), fontWeight: 700, padding: `${U(8)} ${U(16)}`, borderRadius: U(12), border: `${U(2)} solid ${on ? c : "rgba(226,234,242,0.35)"}`, background: on ? `${c}2E` : "rgba(16,34,66,0.7)", color: "#FFFFFF", transition: "all 0.25s ease" }}>{f}<span key={n} className="bolt-anim" style={{ animation: "boltPop 0.3s ease-out both", fontFamily: MONO, fontSize: U(24), color: "#0B1A33", background: on ? c : "#E2EAF2", borderRadius: U(999), padding: `0 ${U(12)}` }}>{n}</span></span>
        ); })}
        <span style={{ flex: 1 }} />
        <span style={{ fontSize: U(20), color: "#E2EAF2", alignSelf: "center" }}>{"Risk factor names are examples"}</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: U(24), flex: 1 }}>
        <div>
          <p style={{ margin: `0 0 ${U(10)}`, fontFamily: MONO, fontSize: U(22), fontWeight: 700, color: "#E2EAF2" }}>{"WORKLIST · "}<span key={list.length} className="bolt-anim" style={{ display: "inline-block", animation: `boltPop ${accDur(0.4)} ease-out ${saved ? accDur(0.75) : "0s"} both`, color: c }}>{list.length + " AT RISK"}</span></p>
          <div style={{ display: "grid", gap: U(8) }}>
            {(exiting ? [exiting, ...list] : list).slice(0, 6).map((p) => (
              <div key={p.id} className="bolt-anim" style={{ ...(p === exiting ? { animation: `accOut ${accDur(0.9)} ease-in-out both`, overflow: "hidden" } : accIn()), display: "grid", gridTemplateColumns: `${U(90)} ${U(150)} 1fr auto`, gap: U(12), alignItems: "center", padding: `${U(10)} ${U(16)}`, borderRadius: U(12), border: `${U(2)} solid ${p.id === openId ? c : "rgba(226,234,242,0.25)"}`, background: p.id === openId ? `${c}22` : "rgba(16,34,66,0.7)", fontSize: U(26), color: "#FFFFFF" }}>
                <strong>{p.init}</strong><span style={{ fontFamily: MONO, fontSize: U(22), color: "#E2EAF2" }}>{p.id}</span><span style={{ fontSize: U(22), color: "#E2EAF2" }}>{accRiqFactors[p.f]}</span><span style={{ fontWeight: 700, color: p === exiting ? "#34D399" : p.od >= 14 ? "#FCA5A5" : "#FDE68A" }}>{p === exiting ? "✓ Scheduled" : p.od + "d overdue"}</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <p style={{ margin: `0 0 ${U(10)}`, fontFamily: MONO, fontSize: U(22), fontWeight: 700, color: "#E2EAF2" }}>{"PATIENT"}</p>
          {saved && <div className="bolt-anim" style={{ ...accIn(0.6), marginBottom: U(14), borderRadius: U(14), padding: `${U(14)} ${U(18)}`, border: `${U(2)} solid #34D399`, background: "rgba(52,211,153,0.12)", fontSize: U(26), color: "#FFFFFF" }}><strong style={{ color: "#34D399" }}>{"✓ J.M. logged"}</strong>{" · Outcome: Scheduled · Barrier: Transportation"}</div>}
          {open ? (
            <div key={open.id} className="bolt-anim" style={{ ...accIn(saved ? 0.75 : 0), borderRadius: U(16), padding: U(22), border: `${U(2)} solid ${c}`, background: "rgba(16,34,66,0.8)" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ fontSize: U(40), fontWeight: 700, color: "#FFFFFF" }}>{open.init}</span><span style={{ fontFamily: MONO, fontSize: U(24), color: "#E2EAF2" }}>{(saved ? "Next · " : "") + open.id}</span></div>
              <p style={{ margin: `${U(10)} 0 ${U(6)}`, fontFamily: MONO, fontSize: U(22), fontWeight: 700, color: c }}>{"WHY FLAGGED"}</p>
              <p style={{ margin: 0, fontSize: U(28), color: "#FFFFFF", lineHeight: 1.4 }}>{accRiqFactors[open.f] + " · " + open.od + " days past the expected treatment interval"}</p>
              <div style={{ marginTop: U(18), fontSize: U(28), fontWeight: 700, textAlign: "center", padding: U(12), borderRadius: U(12), background: `${c}`, color: "#0B1A33" }}>{"Log the call · Save & Next →"}</div>
            </div>
          ) : (
            <div style={{ borderRadius: U(16), padding: U(24), border: `${U(3)} dashed rgba(226,234,242,0.35)`, fontSize: U(28), color: "#E2EAF2" }}>{"Eight patients are slipping past their treatment window. Pick a risk factor to focus the list."}</div>
          )}
        </div>
      </div>
      <p style={{ margin: `${U(14)} 0 0`, fontSize: U(30), fontWeight: 600, color: "#FFFFFF" }}>{"First built for retina practices; oncology is next."}</p>
    </div>
  );
}

// ---------------- 2.8 PRACTICE DASHBOARD ----------------
function AccPractice() {
  const c = ACC_PRODUCT_COLORS.practice;
  const panel = (i: number, title: string, tells: string, body: React.ReactNode) => (
    <div key={title} className="bolt-anim" style={{ ...accIn(i * 0.05), borderRadius: U(18), padding: U(22), border: `${U(2)} solid ${c}77`, background: "rgba(16,34,66,0.75)", display: "grid", gridTemplateRows: `auto ${U(230)} 1fr` }}>
      <p style={{ margin: 0, fontSize: U(30), fontWeight: 700, color: "#FFFFFF" }}>{title}</p>
      <div style={{ display: "flex", alignItems: "center" }}>{body}</div>
      <p style={{ margin: 0, fontSize: U(24), color: "#E2EAF2", lineHeight: 1.35, alignSelf: "start" }}><strong style={{ color: c }}>{"What this tells you: "}</strong>{tells}</p>
    </div>
  );
  const big = (v: React.ReactNode, unit?: string) => <p style={{ margin: 0, fontSize: U(100), fontWeight: 700, color: "#FFFFFF", fontFamily: MONO, lineHeight: 1 }}>{v}{unit && <span style={{ fontSize: U(36) }}>{unit}</span>}</p>;
  const trend = [38, 44, 51, 57];
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <AccHeader product="practice" name={ACC_PRACTICE_NAME} problem="The quarterly business review (QBR) is a static slide deck, out of date the day after it's presented." does="One live view of the partnership: purchasing, rebates and inventory, presented by your rep each quarter and open to you any day in between." />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: U(18), flex: 1 }}>
        {panel(0, "Biosimilar adoption", "How much of your eligible volume has moved to lower-cost biosimilars.", (
          <svg viewBox="0 0 300 170" width="100%" height="100%" aria-hidden="true">{trend.map((v, i) => <g key={i}><rect className="bolt-anim" style={{ transformBox: "fill-box", transformOrigin: "bottom", animation: `litUp ${accDur(0.5)} cubic-bezier(.2,.7,.2,1) ${accDur(0.2 + i * 0.12)} both` }} x={20 + i * 70} y={160 - v * 2.2} width="44" height={v * 2.2} rx="6" fill={i === 3 ? c : "#64748B"} /><text className="bolt-anim" style={{ animation: `boltIn ${accDur(0.3)} ease-out ${accDur(0.45 + i * 0.12)} both` }} x={42 + i * 70} y={150 - v * 2.2} textAnchor="middle" fontSize="20" fontWeight="700" fill="#FFFFFF">{v + "%"}</text></g>)}</svg>
        ))}
        {panel(1, "GPO rebate", "Rebates your group purchasing organization (GPO) membership returned this quarter.", big(<AccNum to={120} from={0} delay={0.25} fmt={(n) => "$" + Math.round(n) + "K"} />))}
        {panel(2, "MID performance", "How much is filled by your medically integrated dispensing (MID) pharmacy, the one inside your practice.", big(<AccNum to={78} from={0} delay={0.3} fmt={(n) => Math.round(n) + "%"} />))}
        {panel(3, "Days of inventory", "Whether stock on the shelf matches what you use; target 14–21 days.", (
          <div style={{ width: "100%" }}>
            {big(<AccNum to={18} from={0} delay={0.35} fmt={(n) => String(Math.round(n))} />, " days")}
            <div style={{ position: "relative", height: U(14), borderRadius: U(7), background: "rgba(226,234,242,0.15)", marginTop: U(26) }}>
              <span style={{ position: "absolute", top: 0, bottom: 0, left: `${(14 / 30) * 100}%`, width: `${(7 / 30) * 100}%`, borderRadius: U(7), background: `${c}88` }} />
              <span className="bolt-anim" style={{ position: "absolute", top: U(-9), width: U(6), height: U(32), marginLeft: U(-3), borderRadius: U(3), background: "#FFFFFF", left: `${(18 / 30) * 100}%`, animation: `accSlideIn ${accDur(0.9)} cubic-bezier(.2,.7,.2,1) ${accDur(0.35)} both` }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: U(8), fontFamily: MONO, fontSize: U(18), color: "#E2EAF2" }}><span>{"0"}</span><span>{"Target 14–21"}</span><span>{"30"}</span></div>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: U(18), marginTop: U(18), flexWrap: "wrap" }}>
        <span style={{ fontFamily: MONO, fontSize: U(22), fontWeight: 700, color: "#E2EAF2", border: `${U(2)} solid #E2EAF2`, borderRadius: U(8), padding: `${U(4)} ${U(12)}` }}>{"COMING"}</span>
        <span style={{ fontSize: U(28), color: "#FFFFFF" }}>{"Asking questions about your data in plain English"}</span>
        <span style={{ flex: 1 }} />
        <span style={{ fontSize: U(20), color: "#E2EAF2" }}>{"Synthetic, rounded figures · most recent quarter"}</span>
      </div>
      <p style={{ margin: `${U(14)} 0 0`, fontSize: U(30), fontWeight: 600, color: "#FFFFFF" }}>{"Your rep walks you through it every quarter, and you can open it yourself any day in between."}</p>
    </div>
  );
}

// ---------------- 2.10 HOW WE BUILT THIS ----------------
function AccBuilt({ beat }: { beat: number }) {
  const steps = [["Specify", "What it must do is written down first."], ["Build", "AI coding agents write and test the code."], ["Check", "Every change is checked against that specification."], ["Approve", "A person reviews it before it ships."]];
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <h1 style={{ margin: 0, fontSize: U(72), fontWeight: 700, color: "#FFFFFF", letterSpacing: -1 }}>{"How we built this"}</h1>
      <p style={{ margin: `${U(16)} 0 ${U(36)}`, fontSize: U(36), color: "#E2EAF2", lineHeight: 1.4, maxWidth: U(1500) }}>{"Written as a specification first, built by AI coding agents, and every change checked against that specification before it ships."}</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: U(20) }}>
        {steps.map(([t, d], i) => (
          <div key={t} className="bolt-anim" style={{ borderRadius: U(18), padding: U(26), border: `${U(2)} solid ${ACC_COLOR}88`, background: `${ACC_COLOR}12`, ...(beat >= 1 ? accIn(i * 0.07) : { opacity: 0.15 }) }}>
            <p style={{ margin: 0, fontFamily: MONO, fontSize: U(26), fontWeight: 700, color: ACC_COLOR }}>{"0" + (i + 1)}</p>
            <p style={{ margin: `${U(6)} 0`, fontSize: U(40), fontWeight: 700, color: "#FFFFFF" }}>{t}</p>
            <p style={{ margin: 0, fontSize: U(28), color: "#E2EAF2", lineHeight: 1.35 }}>{d}</p>
          </div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: U(20), marginTop: U(28), flex: 1, opacity: beat >= 2 ? 1 : 0, transition: "opacity 0.25s ease" }}>
        {ACC_CONFIG.buildStats ? <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: U(14) }}>{ACC_CONFIG.buildStats.map((s) => <div key={s.k} style={{ borderRadius: U(14), padding: U(18), border: `${U(2)} solid rgba(226,234,242,0.35)` }}><p style={{ margin: 0, fontSize: U(96), fontWeight: 700, color: "#FFFFFF" }}>{s.v}</p><p style={{ margin: 0, fontSize: U(26), color: "#E2EAF2" }}>{s.k}</p></div>)}</div> : <AccPending what="build stats from the real build log" h={200} />}
        <AccPending what="90-second build time-lapse video" h={200} />
      </div>
    </div>
  );
}

// ---------------- 2.11 CLOSE ----------------
function AccClose({ beat }: { beat: number }) {
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", justifyContent: "center" }}>
      <h1 className="bolt-anim" style={{ ...accIn(), margin: 0, fontSize: U(84), fontWeight: 700, color: "#FFFFFF", letterSpacing: -1.5, lineHeight: 1.1, maxWidth: U(1600) }}>{"McKesson accelerates development, delivering innovative solutions to "}<span style={{ color: ACC_COLOR }}>{"support your practice and patients."}</span></h1>
      <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: U(40), alignItems: "center", marginTop: U(70), opacity: beat >= 1 ? 1 : 0, transition: "opacity 0.25s ease" }}>
        <p style={{ margin: 0, fontSize: U(72), fontWeight: 700, color: ACC_COLOR }}>{"Questions?"}</p>
        <div style={{ width: U(520) }}>{ACC_CONFIG.followUp ? <p style={{ margin: 0, fontSize: U(30), color: "#FFFFFF" }}>{ACC_CONFIG.followUp}</p> : <AccPending what="marketing follow-up QR or contact slide" h={220} />}</div>
      </div>
    </div>
  );
}

// ---------------- PRESENTER ----------------
type AccSection = { id: string; label: string; plan: string; beats: number; render: (beat: number) => React.ReactNode };
const accSections: AccSection[] = [
  { id: "title", label: "Title", plan: "0:00–2:00", beats: 1, render: () => <AccTitle /> },
  { id: "timeline", label: "Shrinking timeline", plan: "2:00–7:00", beats: accEras.length + 2, render: (b) => <AccTimeline beat={b} /> },
  { id: "platform", label: "AI platform: build + data", plan: "7:00–8:30", beats: 1, render: () => <AccPlatform /> },
  { id: "questions", label: "Question cards", plan: "8:30–9:00", beats: 1, render: () => <AccQuestions /> },
  { id: "ira", label: "IRA Part B model", plan: "≈ 4 min", beats: IRA_BEATS.length, render: (b) => <AccIra beat={b} /> },
  { id: "titan", label: "Titan", plan: "≈ 2.5–3 min", beats: accTitanChanges.length + 1, render: (b) => <AccTitan beat={b} /> },
  { id: "retentioniq", label: "RetentionIQ", plan: "≈ 2.5–3 min", beats: 3, render: (b) => <AccRetention beat={b} /> },
  { id: "practice", label: ACC_PRACTICE_NAME, plan: "≈ 2 min", beats: 1, render: () => <AccPractice /> },
  { id: "meridian", label: "Meridian", plan: "≈ 2.5–3 min · to 23:00", beats: accWeightSets.length, render: (b) => <AccMeridian beat={b} /> },
  { id: "close", label: "Close and Q&A", plan: "23:00–30:00", beats: 2, render: (b) => <AccClose beat={b} /> },
];
const accSteps = accSections.flatMap((s, si) => Array.from({ length: s.beats }, (_, b) => ({ si, b })));
const accFirstStep = (si: number) => accSteps.findIndex((x) => x.si === si);

function AccPresenter({ start, onExit }: { start: number; onExit: () => void }) {
  const [step, setStep] = useState(Math.min(Math.max(start, 0), accSteps.length - 1));
  const [index, setIndex] = useState(false);
  const [t0] = useState(() => Date.now());
  const [now, setNow] = useState(Date.now());
  const { si, b } = accSteps[step];
  useEffect(() => { try { window.history.replaceState(null, "", `#acc/${step}`); } catch { /* ignore */ } }, [step]);
  useEffect(() => { const id = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(id); }, []);
  useEffect(() => {
    const go = (n: number) => setStep(Math.min(Math.max(n, 0), accSteps.length - 1));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); setIndex((v) => !v); return; }
      if (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") { e.preventDefault(); setIndex(false); setStep((s) => Math.min(s + 1, accSteps.length - 1)); }
      else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); setIndex(false); setStep((s) => Math.max(s - 1, 0)); }
      else if (e.key === "Home") go(0);
      else if (e.key === "End") go(accSteps.length - 1);
      else if (/^[0-9]$/.test(e.key)) { const n = e.key === "0" ? 9 : Number(e.key) - 1; if (n < accSections.length) { setIndex(false); go(accFirstStep(n)); } }
      else if (e.key === "-" && accSections.length > 10) { setIndex(false); go(accFirstStep(10)); }
      else if (e.key === "=" && accSections.length > 11) { setIndex(false); go(accFirstStep(11)); }
      else if (e.key === "f" || e.key === "F") { const d = document as Document & { fullscreenElement: Element | null }; if (d.fullscreenElement) document.exitFullscreen?.().catch(() => undefined); else document.documentElement.requestFullscreen?.().catch(() => undefined); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const sec = accSections[si];
  const el = Math.floor((now - t0) / 1000);
  const clock = `${Math.floor(el / 60)}:${String(el % 60).padStart(2, "0")}`;
  return (
    <div role="dialog" aria-label="Accelerate 2026 presenter" style={{ position: "fixed", inset: 0, zIndex: 1000, ["--u" as string]: "min(calc(100vw / 1920), calc(100vh / 1080))", background: "radial-gradient(ellipse at 20% 0%, #13294B 0%, #071226 60%)", color: "#FFFFFF", fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif", overflow: "hidden" } as React.CSSProperties}>
      <style>{BOLT_CSS}</style>
      <div onClick={() => setStep((s) => Math.min(s + 1, accSteps.length - 1))} style={{ position: "absolute", inset: 0, padding: `${U(56)} ${U(96)} ${U(80)}`, cursor: "default" }}>
        <div key={sec.id} onClick={(e) => e.stopPropagation()} className="bolt-anim" style={{ height: "100%", animation: "boltIn 0.25s ease-out both" }}>{sec.render(b)}</div>
      </div>
      <div style={{ position: "absolute", left: U(96), right: U(96), bottom: U(26), display: "flex", alignItems: "center", gap: U(16) }}>
        <span style={{ fontFamily: MONO, fontSize: U(18), color: "#E2EAF2" }}>{String(si + 1).padStart(2, "0") + " · " + sec.label}</span>
        <span style={{ flex: 1, height: U(4), borderRadius: U(2), background: "rgba(226,234,242,0.15)" }}><span style={{ display: "block", height: "100%", width: `${((step + 1) / accSteps.length) * 100}%`, borderRadius: U(2), background: ACC_COLOR, transition: "width 0.25s ease" }} /></span>
        <span style={{ display: "flex", gap: U(6) }}>{Array.from({ length: sec.beats }, (_, k) => <span key={k} style={{ width: U(10), height: U(10), borderRadius: "50%", background: k <= b ? ACC_COLOR : "rgba(226,234,242,0.25)" }} />)}</span>
      </div>
      {index && (
        <div className="bolt-anim" style={{ position: "absolute", inset: 0, background: "rgba(4,10,24,0.94)", padding: `${U(60)} ${U(96)}`, animation: "boltIn 0.2s ease-out both" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: U(24), marginBottom: U(28) }}>
            <h2 style={{ margin: 0, fontSize: U(48), color: "#FFFFFF" }}>{"Sections"}</h2>
            <span style={{ fontFamily: MONO, fontSize: U(28), color: ACC_COLOR }}>{"Elapsed " + clock + " / 30:00"}</span>
            <span style={{ flex: 1 }} />
            <BoltButton onClick={onExit} style={{ fontSize: U(22) }}><span>{"Exit presenter"}</span></BoltButton>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: U(14) }}>
            {accSections.map((s, i) => (
              <button key={s.id} type="button" onClick={() => { setIndex(false); setStep(accFirstStep(i)); }} style={{ fontFamily: "inherit", textAlign: "left", cursor: "pointer", borderRadius: U(14), padding: `${U(16)} ${U(20)}`, border: `${U(2)} solid ${i === si ? ACC_COLOR : "rgba(226,234,242,0.3)"}`, background: i === si ? `${ACC_COLOR}22` : "rgba(16,34,66,0.7)", color: "#FFFFFF" }}>
                <span style={{ fontFamily: MONO, fontSize: U(22), color: ACC_COLOR }}>{(i === 9 ? "0" : i === 10 ? "-" : i === 11 ? "=" : String(i + 1)) + "  "}</span><span style={{ fontSize: U(30), fontWeight: 700 }}>{s.label}</span>
                <span style={{ display: "block", fontFamily: MONO, fontSize: U(20), color: "#E2EAF2", marginTop: U(4) }}>{s.plan}</span>
              </button>
            ))}
          </div>
          <p style={{ margin: `${U(26)} 0 0`, fontSize: U(22), color: "#E2EAF2" }}>{"→ / space next · ← back · 1–9, 0 jump to a section · Esc this index · F full screen · in the IRA model: B cycles the refund basis"}</p>
        </div>
      )}
    </div>
  );
}

// ---------------- SITE PAGE (internal landing) ----------------
const accPendingList = [
    { item: "H.R. 4299 rebate multiplier: 1.06 (default, $37.10) or 1.043", owner: "Dan" },
  { item: "RetentionIQ risk-factor names (currently examples)", owner: "Dan" },
  { item: "Follow-up route: marketing QR or contact slide", owner: "Marketing" },
  { item: "Approval of era lines, talk lines and the ChatGPT mention", owner: "Marketing" },
  { item: "Titan monitoring cadence and verification step (on screen: continuous; structured with a source link)", owner: "Dan" },
];

function AccPage({ onNavigate }: { onNavigate: Navigate }) {
  const [presenting, setPresenting] = useState<number | null>(null);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const m = window.location.hash.match(/^#acc\/(\d+)$/);
    if (m) setPresenting(Number(m[1]));
  }, []);
  const startAt = (step: number) => { setPresenting(step); };
  const exit = () => { setPresenting(null); try { window.history.replaceState(null, "", window.location.pathname); } catch { /* ignore */ } };
  const sections = [{ id: "acc-run", label: "Run of show" }, { id: "acc-pending", label: "Pending inputs" }, { id: "acc-keys", label: "Controls" }];
  return (
    <SolPage id="acc-page">
      {presenting !== null && <AccPresenter start={presenting} onExit={exit} />}
      <SolHero eyebrow="ACC · Accelerate 2026 · Nov 18" name="Building the Future" status="Prototype" statusColor="#FBBF24" color={ACC_COLOR}
        line1="Accelerating Care with Technical Innovation"
        line2="The 30-minute presenter deck for McKesson Accelerate. Full screen, driven from the keyboard or a clicker, synthetic data throughout. This version is the prototype and local fallback for the stage build."
        tiles={[{ head: "10 sections", label: "Title to Q&A", sub: "Run of show from the feature spec" }, { head: "30 min", label: "Timed plan", sub: "Running clock in the section index" }, { head: "Keyboard", label: "No mouse needed", sub: "Clicker-friendly; reload resumes" }]}
        sections={sections} />
      <div style={{ marginTop: 20 }}>
        <BoltButton onClick={() => startAt(0)} style={{ background: ACC_COLOR, color: "#0B1A33", borderColor: ACC_COLOR, fontSize: 18, padding: "12px 22px" }}><span>{"Start presenting"}</span><BoltIcon kind="arrow" /></BoltButton>
      </div>
      <SolSection id="acc-run" num="01" label="Run of show" title="Eleven sections, thirty minutes" sub="Select a section to start presenting from there." icon="list" color={ACC_COLOR}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: 10 }}>
          {accSections.map((s, i) => (
            <button key={s.id} type="button" onClick={() => startAt(accFirstStep(i))} style={{ fontFamily: "inherit", textAlign: "left", cursor: "pointer", borderRadius: 12, padding: "14px 16px", border: `1px solid ${ACC_COLOR}55`, background: "rgba(16,34,66,0.6)", color: "#FFFFFF" }}>
              <span style={{ fontFamily: MONO, fontSize: 13, color: ACC_COLOR }}>{"2." + (i + 1) + "  ·  " + s.plan}</span>
              <span style={{ display: "block", fontSize: 17, fontWeight: 700, marginTop: 4 }}>{s.label}</span>
              <span style={{ display: "block", fontSize: 14, color: "#B8C8DA", marginTop: 2 }}>{s.beats + (s.beats === 1 ? " step" : " steps") + (ACC_STATUS[s.id] ? " · " + ACC_STATUS[s.id] : "")}</span>
            </button>
          ))}
        </div>
      </SolSection>
      <SolSection id="acc-pending" num="02" label="Pending inputs" title="What's still a placeholder" sub="These show as yellow dashed boxes in the deck until they arrive. Everything else follows the spec's defaults." icon="check" color={ACC_COLOR}>
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 8 }}>
          {accPendingList.map((p) => <li key={p.item} style={{ display: "flex", gap: 12, alignItems: "baseline", padding: "10px 14px", borderRadius: 10, border: "1px dashed rgba(251,191,36,0.5)", background: "rgba(251,191,36,0.05)", fontSize: 15.5, color: "#E2EAF2" }}><span style={{ fontFamily: MONO, fontSize: 12, color: "#FBBF24", minWidth: 80 }}>{p.owner}</span>{p.item}</li>)}
        </ul>
      </SolSection>
      <SolSection id="acc-keys" num="03" label="Controls" title="Driving the deck" icon="sliders" color={ACC_COLOR}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))", gap: 10 }}>
          {[["→ or space", "Next step"], ["←", "Previous step"], ["Esc", "Section index and clock"], ["1–9, 0", "Jump to section 1–10"], ["F", "Browser full screen"], ["B", "IRA model: cycle refund basis (avg. cost, WAC, ASP)"]].map(([k, v]) => (
            <div key={k} style={{ borderRadius: 12, padding: "12px 14px", background: "rgba(16,34,66,0.6)", border: "1px solid rgba(184,200,218,0.2)" }}><p style={{ margin: 0, fontFamily: MONO, fontSize: 16, fontWeight: 700, color: ACC_COLOR }}>{k}</p><p style={{ margin: "4px 0 0", fontSize: 15, color: "#D0DAE6" }}>{v}</p></div>
          ))}
        </div>
      </SolSection>
      <SolFooter strong="Stage version next." text="Once marketing and legal sign off, this becomes the reference for the Bolt build in the McKesson design language." onNavigate={onNavigate} cta={{ label: "Bolt Build", target: "bolt", color: BOLT_COLOR }} />
    </SolPage>
  );
}


// ============================================================
// BOLT PAAS PRESENTATION (combined Build + Data deck)
// ============================================================
const paasDeck: { part: "Bolt Build" | "Bolt Data"; label: string; sub: string }[] = [
  { part: "Bolt Build", label: "Build in weeks, not months", sub: "Title and layer stack" },
  { part: "Bolt Build", label: "From ~6 months to 2–4 weeks", sub: "KPIs and drag-the-timeline" },
  { part: "Bolt Build", label: "Nine applications in under 6 months", sub: "Proof timeline and snapshot" },
  { part: "Bolt Build", label: "Watch a business owner build", sub: "Live build demo" },
  { part: "Bolt Build", label: "Choose the ownership", sub: "Engagement models" },
  { part: "Bolt Build", label: "Domain experts build the tools", sub: "Build close" },
  { part: "Bolt Data", label: "Enterprise data, turned into capabilities", sub: "Data layer title" },
  { part: "Bolt Data", label: "Value trapped in silos", sub: "Relay vs. one intent layer" },
  { part: "Bolt Data", label: "A connected enterprise data foundation", sub: "Eight governed domains" },
  { part: "Bolt Data", label: "Build once, use everywhere", sub: "Domains to capabilities" },
  { part: "Bolt Data", label: "One request, apps and data", sub: "Intent demo" },
  { part: "Bolt Data", label: "A connected, governed healthcare intelligence ecosystem", sub: "Close" },
];

// Keyboard controls shared by the presenter landing pages
function PresenterKeysGrid({ extra = [] }: { extra?: [string, string][] }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))", gap: 10 }}>
      {[["→ or space", "Next scene"], ["←", "Previous scene"], ["Hold L", "Spotlight"], ["Z", "Zoom where the pointer is"], ["Esc", "Leave zoom, then exit"], ...extra].map(([k, v]) => (
        <div key={k} style={{ borderRadius: 12, padding: "12px 14px", background: "rgba(16,34,66,0.6)", border: "1px solid rgba(184,200,218,0.2)" }}><p style={{ margin: 0, fontFamily: MONO, fontSize: 16, fontWeight: 700, color: BOLT_COLOR }}>{k}</p><p style={{ margin: "4px 0 0", fontSize: 15, color: "#D0DAE6" }}>{v}</p></div>
      ))}
    </div>
  );
}

function PaasPresentationPage({ onNavigate }: { onNavigate: Navigate }) {
  const [presenting, setPresenting] = useState<number | null>(null);
  const sections = [{ id: "paas-run", label: "Run of show" }, { id: "paas-keys", label: "Controls" }];
  return (
    <SolPage id="paas-presentation-page">
      {presenting !== null && <BoltPresenter deck="full" start={presenting} onExit={() => setPresenting(null)} onNavigate={onNavigate} />}
      <SolHero eyebrow="Bolt PaaS · Presentation" name="Bolt PaaS" color={BOLT_COLOR}
        line1="One platform: Bolt Build for applications, Bolt Data for governed data."
        line2="The strongest scenes from both layers in one full-screen deck, for leadership and partner briefings."
        tiles={[{ head: "12 scenes", label: "Build, then Data", sub: "About 15–20 minutes" }, { head: "Live demos", label: "Build and intent", sub: "Animated, illustrative" }, { head: "Keyboard", label: "Clicker-friendly", sub: "Spotlight and zoom built in" }]}
        sections={sections} />
      <div style={{ marginTop: 20 }}>
        <BoltButton onClick={() => setPresenting(0)} style={{ background: BOLT_COLOR, color: "#0B1A33", borderColor: BOLT_COLOR, fontSize: 18, padding: "12px 22px" }}><span>{"Start presenting"}</span><BoltIcon kind="arrow" /></BoltButton>
        <BoltButton className="bolt-pdf-link" onClick={() => window.open(`${window.location.pathname}?print=${PRINT_PARAM}`, "_blank", "noopener")} style={{ background: "transparent", fontSize: 18, padding: "12px 22px", marginLeft: 12 }}><span>{"Download PDF"}</span><BoltIcon kind="down" /></BoltButton>
      </div>
      <SolSection id="paas-run" num="01" label="Run of show" title="Twelve scenes, two layers" sub="Select a scene to start presenting from there." icon="list" color={BOLT_COLOR}>
        {(["Bolt Build", "Bolt Data"] as const).map((part) => {
          const c = part === "Bolt Build" ? BOLT_COLOR : DP_COLOR;
          return (
            <div key={part} style={{ marginBottom: 18 }}>
              <p style={{ margin: "0 0 10px", display: "flex", alignItems: "center", gap: 8, fontFamily: MONO, fontSize: 13, fontWeight: 700, letterSpacing: 1.2, textTransform: "uppercase", color: c }}><BoltGlyphIcon kind={part === "Bolt Build" ? "bolt" : "db"} size={16} color={c} />{part}</p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: 10 }}>
                {paasDeck.map((d, i) => d.part !== part ? null : (
                  <button key={d.label} type="button" onClick={() => setPresenting(i)} style={{ fontFamily: "inherit", textAlign: "left", cursor: "pointer", borderRadius: 12, padding: "14px 16px", border: `1px solid ${c}55`, background: "rgba(16,34,66,0.6)", color: "#FFFFFF" }}>
                    <span style={{ fontFamily: MONO, fontSize: 13, color: c }}>{String(i + 1).padStart(2, "0")}</span>
                    <span style={{ display: "block", fontSize: 17, fontWeight: 700, marginTop: 4 }}>{d.label}</span>
                    <span style={{ display: "block", fontSize: 14, color: "#B8C8DA", marginTop: 2 }}>{d.sub}</span>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </SolSection>
      <SolSection id="paas-keys" num="02" label="Controls" title="Driving the deck" icon="sliders" color={BOLT_COLOR}>
        <PresenterKeysGrid />
      </SolSection>
      <SolFooter strong="Two layers, one platform." text="Go deeper on either layer." onNavigate={onNavigate} cta={{ label: "Bolt Build", target: "bolt", color: BOLT_COLOR }} />
    </SolPage>
  );
}

// EOT AIM 28 (Jan 5): landing page for the five-scene Exec Team deck
const eotRunOfShow = ["Title", "What is Bolt?", "What it changes", "What it's solving today", "Value and scale"];

// Print view (?print=eot): seven 1920x1080 pages at the deck's 1080p scale, each scene in its end state.
const eotPrintPages: { id: (typeof eotSceneIds)[number]; open: EotOpen; label: string }[] = [
  { id: "e-title", open: null, label: "Title" },
  { id: "e-what", open: null, label: "What is Bolt?" },
  { id: "e-changes", open: null, label: "What it changes" },
  { id: "e-solving", open: null, label: "What it's solving today" },
  { id: "e-solving", open: "nova", label: "Nova" },
  { id: "e-solving", open: "practice", label: PRACTICE_NAME },
  { id: "e-value", open: null, label: "Value" },
];
function EotPrint() {
  const month = new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" });
  const s = (1920 - 2 * EOT_SIDE_CLEAR) / EOT_CANVAS_W;
  const top = Math.round((1080 - EOT_CANVAS_H * s) / 2) + 12;
  const shell: React.CSSProperties = { background: "radial-gradient(ellipse at 70% 20%, #12305A 0%, #0B1A33 55%, #071021 100%)", color: "#E2EAF2", fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif" };
  const n = eotPrintPages.length;
  return (
    <div className="bolt-print">
      <style>{BOLT_PRINT_CSS}</style>
      <style>{EOT_CSS}</style>
      <div className="bolt-print-toolbar">
        <BoltButton onClick={() => window.print()} style={{ background: BOLT_COLOR, color: "#0B1A33", borderColor: BOLT_COLOR }}><span>Print / Save as PDF</span></BoltButton>
        <span>In Chrome: Destination → Save as PDF. Margins and headers are set automatically.</span>
      </div>
      {eotPrintPages.map((pg, i) => (
        <section key={i} className="bolt-print-page" data-eot-print-page={pg.label} aria-label={`Page ${i + 1} of ${n}: ${pg.label}`} style={shell}>
          <div aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", backgroundImage: "radial-gradient(rgba(184,200,218,0.14) 1px, transparent 1.2px)", backgroundSize: "26px 26px", WebkitMaskImage: "radial-gradient(ellipse at 75% 25%, black 0%, transparent 70%)", maskImage: "radial-gradient(ellipse at 75% 25%, black 0%, transparent 70%)" }} />
          <span style={{ position: "absolute", left: 32, top: 32, display: "inline-flex", alignItems: "center", gap: 10, fontSize: 16, fontWeight: 600, color: "#B8C8DA" }}><BoltGlyphIcon kind="bolt" size={20} />{"Bolt PaaS · EOT AIM 28"}</span>
          <div data-eot-canvas style={{ position: "absolute", left: EOT_SIDE_CLEAR, top, width: EOT_CANVAS_W, boxSizing: "border-box", padding: "0 48px", transform: `scale(${s})`, transformOrigin: "0 0" }}>
            <div data-eot-content style={{ height: EOT_CANVAS_H, display: "flex", flexDirection: "column" }}><EotScene id={pg.id} open={pg.open} onToggle={() => undefined} still /></div>
          </div>
          <div className="bolt-print-footer">{`McKesson Internal · Bolt PaaS · EOT AIM 28 · ${month} · ${i + 1} / ${n}`}</div>
        </section>
      ))}
    </div>
  );
}

function EotPage({ onNavigate }: { onNavigate: Navigate }) {
  const [presenting, setPresenting] = useState<number | null>(null);
  const motion = useEotMotion();
  const [motionFocus, setMotionFocus] = useState(false);
  const sections = [{ id: "eot-run", label: "Run of show" }, { id: "eot-keys", label: "Controls" }];
  return (
    <SolPage id="eot-page">
      {presenting !== null && <EotPresenter start={presenting} onExit={() => setPresenting(null)} />}
      <SolHero eyebrow={"Decks \u00B7 EOT AIM 28 \u00B7 Jan 5"} name="Bolt PaaS" color={BOLT_COLOR}
        line1="Ideas to governed software in weeks, not months."
        line2="Five scenes for the Exec Team update: what Bolt is, what it changes, what it solves today, and what it takes to scale."
        tiles={[{ head: "5 scenes", label: "Title plus four", sub: "About 10 minutes" }, { head: "Live demo", label: "A business owner builds", sub: "Animated, illustrative" }, { head: "Keyboard", label: "Clicker-friendly", sub: "Spotlight and zoom built in" }]}
        sections={sections} />
      <div style={{ marginTop: 20, display: "flex", flexWrap: "wrap", alignItems: "center", rowGap: 14 }}>
        <BoltButton onClick={() => setPresenting(0)} style={{ background: BOLT_COLOR, color: "#0B1A33", borderColor: BOLT_COLOR, fontSize: 18, padding: "12px 22px" }}><span>{"Start presenting"}</span><BoltIcon kind="arrow" /></BoltButton>
        <BoltButton className="bolt-pdf-link" onClick={() => window.open(`${window.location.pathname}?print=${EOT_PRINT_PARAM}`, "_blank", "noopener")} style={{ background: "transparent", fontSize: 18, padding: "12px 22px", marginLeft: 12 }}><span>{"Download PDF"}</span><BoltIcon kind="down" /></BoltButton>
        <div data-eot-motion-toggle style={{ marginLeft: 24 }}>
          <label style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 10, cursor: "pointer", fontSize: 16, lineHeight: "22px", fontWeight: 600, color: "#FFFFFF" }}>
            <input type="checkbox" role="switch" checked={motion === "on"} onChange={(ev) => setEotMotion(ev.target.checked ? "on" : "off")} onFocus={(ev) => setMotionFocus(ev.currentTarget.matches(":focus-visible"))} onBlur={() => setMotionFocus(false)} aria-describedby="eot-motion-help" style={srOnly} />
            <span aria-hidden="true" style={{ position: "relative", flexShrink: 0, width: 40, height: 22, borderRadius: 11, background: motion === "on" ? BOLT_COLOR : "rgba(184,200,218,0.35)", outline: motionFocus ? "2px solid #FFFFFF" : "none", outlineOffset: 2 }}>
              <span style={{ position: "absolute", top: 3, left: motion === "on" ? 21 : 3, width: 16, height: 16, borderRadius: "50%", background: motion === "on" ? "#0B1A33" : "#FFFFFF" }} />
            </span>
            <span>Play animations</span>
          </label>
          <p id="eot-motion-help" style={{ margin: "2px 0 0", fontSize: 14, lineHeight: "20px", color: "#B8C8DA" }}>Turn off to show each scene in its finished state.</p>
        </div>
      </div>
      <SolSection id="eot-run" num="01" label="Run of show" title="Five scenes, about ten minutes" sub="Select a scene to start presenting from there." icon="list" color={BOLT_COLOR}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: 10 }}>
          {eotRunOfShow.map((label, i) => (
            <button key={label} type="button" onClick={() => setPresenting(i)} style={{ fontFamily: "inherit", textAlign: "left", cursor: "pointer", borderRadius: 12, padding: "14px 16px", border: `1px solid ${BOLT_COLOR}55`, background: "rgba(16,34,66,0.6)", color: "#FFFFFF" }}>
              <span style={{ fontFamily: MONO, fontSize: 13, color: BOLT_COLOR }}>{String(i + 1).padStart(2, "0")}</span>
              <span style={{ display: "block", fontSize: 17, fontWeight: 700, marginTop: 4 }}>{label}</span>
            </button>
          ))}
        </div>
      </SolSection>
      <SolSection id="eot-keys" num="02" label="Controls" title="Driving the deck" icon="sliders" color={BOLT_COLOR}>
        <PresenterKeysGrid extra={[["M", "Animations on or off"]]} />
      </SolSection>
    </SolPage>
  );
}

// ============================================================
// READY, SET, BOLT deck (Jan 20 technology update): its own presenter, scenes and landing page.
// It reuses the EOT canvas, heading, bar, stack and motion setting as they are and changes none of them.
// ============================================================
const RSB_NAME = "Ready, Set, Bolt";
// namePlan: name the CIO's 90-day plan on the "being tightened" column. asOf: the date under the proof numbers.
const RSB_CONFIG: { namePlan: boolean; asOf: string } = { namePlan: false, asOf: "Sep 22, 2026" };
type RsbAct = "Ready" | "Set" | "Bolt";
const rsbActs: RsbAct[] = ["Ready", "Set", "Bolt"];
const rsbSceneIds = ["r-film-evo", "r-title", "r-ship", "r-next", "r-film-bolt", "r-what", "r-changes", "r-outside", "r-path", "r-status", "r-proof", "r-practice", "r-nova", "r-titan", "r-engage", "r-ask"] as const;
type RsbSceneId = (typeof rsbSceneIds)[number];
// Run of show, in the order of rsbSceneIds: act, landing-page label and planned time
const rsbRunOfShow: { id: RsbSceneId; act: RsbAct; label: string; minutes: string }[] = [
  { id: "r-film-evo", act: "Ready", label: "Film: Evolution of Technology", minutes: "1:45" },
  { id: "r-title", act: "Ready", label: "Title", minutes: "0:15" },
  { id: "r-ship", act: "Ready", label: "How long to ship a business app?", minutes: "0:45" },
  { id: "r-next", act: "Ready", label: "Where technology is going", minutes: "1:30" },
  { id: "r-film-bolt", act: "Set", label: "Film: Bolt", minutes: "2:22" },
  { id: "r-what", act: "Set", label: "What is Bolt?", minutes: "2:00" },
  { id: "r-changes", act: "Set", label: "What it changes", minutes: "2:00" },
  { id: "r-outside", act: "Set", label: "Outside Bolt, and on Bolt", minutes: "2:30" },
  { id: "r-path", act: "Set", label: "The safe path", minutes: "3:00" },
  { id: "r-status", act: "Set", label: "What blocks today, what is tightening", minutes: "2:00" },
  { id: "r-proof", act: "Bolt", label: "Proof in numbers", minutes: "1:00" },
  { id: "r-practice", act: "Bolt", label: PRACTICE_NAME, minutes: "2:00" },
  { id: "r-nova", act: "Bolt", label: "Nova", minutes: "2:00" },
  { id: "r-titan", act: "Bolt", label: "Titan", minutes: "2:00" },
  { id: "r-engage", act: "Bolt", label: "How to engage", minutes: "1:30" },
  { id: "r-ask", act: "Bolt", label: "What's next, and the ask", minutes: "1:30" },
];
// The planned total is the sum of the 16 planned times, as m:ss; the landing page shows it in the hero tile and the run of show
const rsbPlannedSeconds = rsbRunOfShow.reduce((t, r) => { const [m, sec] = r.minutes.split(":").map(Number); return t + m * 60 + sec; }, 0);
const RSB_PLANNED = `${Math.floor(rsbPlannedSeconds / 60)}:${String(rsbPlannedSeconds % 60).padStart(2, "0")}`;
// Act marker: every scene's eyebrow starts with its act and number, for example "SET · 08 · Outside Bolt, and on Bolt"
const rsbEyebrow = (id: RsbSceneId, text: string) => {
  const i = rsbSceneIds.indexOf(id);
  return `${rsbRunOfShow[i].act.toUpperCase()} · ${String(i + 1).padStart(2, "0")} · ${text}`;
};
const rsbCol: React.CSSProperties = { flex: 1, minHeight: 0, display: "flex", flexDirection: "column" };

const RSB_CSS = `
@keyframes rsbMark { from { background-color: transparent; color: inherit; } to { background-color: rgba(45,212,191,0.3); color: #FFFFFF; } }
@keyframes rsbScan { from { top: -70px; } to { top: 100%; } }
[data-eot-motion="off"] [data-rsb-engage] circle { display: none; }
@keyframes rsbGrowX { from { transform: scaleX(0); } to { transform: none; } }
@keyframes rsbGrowY { from { transform: scaleY(0); } to { transform: none; } }
@keyframes rsbRise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
@keyframes rsbGlow { 0% { text-shadow: none; } 40% { text-shadow: 0 0 26px rgba(245,158,11,0.85); } 100% { text-shadow: none; } }
@keyframes rsbWipe { from { clip-path: inset(0 var(--rsb-a) 0 0); } to { clip-path: inset(0 var(--rsb-b) 0 0); } }
@keyframes rsbDraw { from { stroke-dasharray: 1.05 1.05; stroke-dashoffset: 1.05; } to { stroke-dasharray: 1.05 1.05; stroke-dashoffset: 0; } }
@keyframes rsbSlide { from { left: 0; } }
`;
// v1.1 build on entry. A scene builds once each time it is entered (the presenter remounts it), then nothing moves.
// Every animated element carries bolt-anim, so motion off and the print view show its end state. One ease throughout.
const rsbPlay = (name: string, delayMs: number, ms: number): React.CSSProperties => ({ animation: `${name} ${ms}ms ${EOT_EASE} ${delayMs}ms both` });
// The same ease in numbers, cubic-bezier(.2,.7,.2,1): the value at time x, and the time at which the value reaches p
const rsbBez = (a: number, b: number, t: number) => 3 * a * t * (1 - t) * (1 - t) + 3 * b * t * t * (1 - t) + t * t * t;
const rsbSolve = (a: number, b: number, target: number) => { let lo = 0, hi = 1; for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; if (rsbBez(a, b, mid) < target) lo = mid; else hi = mid; } return (lo + hi) / 2; };
const rsbEase = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : rsbBez(0.7, 1, rsbSolve(0.2, 0.2, x)));
const rsbEaseTime = (p: number) => (p <= 0 ? 0 : p >= 1 ? 1 : rsbBez(0.2, 0.2, rsbSolve(0.7, 1, p)));
// Counts from 0 up to its value and ends exactly on it; never shows a value past the final one
function RsbCount({ to, fmt, delay = 0, ms = 800 }: { to: number; fmt: (n: number) => string; delay?: number; ms?: number }) {
  const reduced = useEotReduced();
  const [v, setV] = useState(reduced ? to : 0);
  useEffect(() => {
    if (reduced) { setV(to); return; }
    setV(0);
    let raf = 0;
    let t0 = 0;
    const tick = (now: number) => {
      if (!t0) t0 = now;
      const x = Math.min(1, (now - t0) / ms);
      setV(x >= 1 ? to : Math.min(to, to * rsbEase(x)));
      if (x < 1) raf = requestAnimationFrame(tick);
    };
    const timer = window.setTimeout(() => { raf = requestAnimationFrame(tick); }, delay);
    return () => { window.clearTimeout(timer); cancelAnimationFrame(raf); };
  }, [reduced, to, delay, ms]);
  return <>{fmt(v)}</>;
}
// The EotHeading block without its entrance: on a scene that builds, the eyebrow and title are there from the first frame
function RsbHeading({ eyebrow, title, size = 56 }: { eyebrow: string; title: string; size?: number }) {
  return (
    <div data-eot-heading style={{ height: 112, flexShrink: 0 }}>
      <p style={{ margin: "0 0 10px", fontFamily: MONO, fontSize: 18, lineHeight: "24px", fontWeight: 600, letterSpacing: 1.4, textTransform: "uppercase", color: BOLT_COLOR, whiteSpace: "nowrap" }}>{eyebrow}</p>
      <h2 style={{ margin: 0, fontSize: size, lineHeight: "62px", fontWeight: 700, letterSpacing: -1, color: "#FFFFFF", whiteSpace: "nowrap" }}>{title}</h2>
    </div>
  );
}
const rsbMonoTag = (text: string, color: string = BOLT_COLOR, border = "rgba(45,212,191,0.45)") => (
  <span style={{ display: "inline-block", fontFamily: MONO, fontSize: 16, lineHeight: "22px", fontWeight: 600, letterSpacing: 0.4, textTransform: "uppercase", color, border: `1px solid ${border}`, borderRadius: 6, padding: "3px 10px" }}>{text}</span>
);

// r-proof: the EOT stat strip's values (eotProofStats) and the number of teams building (the length of the EOT value
// scene's team list, eotTeams) as four large tiles, with the as-of date and a closing bar. Tiles rise in 120ms apart and
// each number counts up from 0 over 800ms; the closing bar is last.
const rsbProofStats: { prefix: string; to: number; label: string }[] = [...eotProofStats.map(({ prefix, to, label }) => ({ prefix, to, label })), { prefix: "", to: eotTeams.length, label: "teams building" }];
const RSB_PROOF_T = { tile0: 150, tileGap: 120, tileMs: 300, countMs: 800, barGap: 140, barMs: 300 };
function RsbProof() {
  const T = RSB_PROOF_T;
  const bar = T.tile0 + (rsbProofStats.length - 1) * T.tileGap + T.countMs + T.barGap;
  return (
    <div style={{ ...rsbCol, gap: 18 }}>
      <p data-rsb-asof style={{ margin: 0, flexShrink: 0, fontFamily: MONO, fontSize: 18, lineHeight: "24px", fontWeight: 600, letterSpacing: 1.2, color: "#B8C8DA" }}>{"AS OF " + RSB_CONFIG.asOf.toUpperCase()}</p>
      <div style={{ flex: "1 1 0", minHeight: 0, display: "grid", gridTemplateColumns: `repeat(${rsbProofStats.length}, minmax(0, 1fr))`, gap: 18 }}>
        {rsbProofStats.map((st, i) => (
          <div key={st.label} data-rsb-stat className="bolt-anim" style={{ ...EOT_SURFACE, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "24px 20px", textAlign: "center", ...rsbPlay("rsbRise", T.tile0 + i * T.tileGap, T.tileMs) }}>
            <span data-rsb-stat-num style={{ fontSize: 176, lineHeight: "184px", fontWeight: 700, letterSpacing: -4, color: BOLT_COLOR, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{st.prefix}<RsbCount to={st.to} delay={T.tile0 + i * T.tileGap} ms={T.countMs} fmt={(n) => String(Math.round(n))} /></span>
            {/* two lines reserved, so the four numbers share one baseline whether a label wraps or not */}
            <span style={{ marginTop: 10, minHeight: 80, fontSize: 32, lineHeight: "40px", fontWeight: 600, color: "#FFFFFF", textWrap: "balance" }}>{st.label}</span>
          </div>
        ))}
      </div>
      <div className="bolt-anim" data-rsb-proof-bar style={{ flexShrink: 0, ...rsbPlay("rsbRise", bar, T.barMs) }}><EotBar text="Nine applications in Provider Solutions: one example of how a business unit can do this inside McKesson's standards." /></div>
    </div>
  );
}

// v1.1: a product scene in the look of the Accelerate deck's PracticeEdge slide, re-drawn in the EOT canvas: header row
// (product dot, name, status pill, tags), the problem and what it does in two columns, four metric cards, a "coming"
// line with the data note, and one bold closing line. AccPractice and AccHeader are the reference and are not used here.
// Builds on entry: the header and the two text columns are there from the first frame; the cards rise in 120ms apart,
// each card's figure builds (see the scene), and the coming line and the closing line arrive last.
const RSB_APP_T = { card0: 150, cardGap: 120, cardMs: 300, countMs: 800, coming: 2150, closing: 2350, lateMs: 300 };
const rsbSegText = (segs: EotSeg[]) => segs.map((x) => (typeof x === "string" ? x : x.t)).join("");
type RsbAppCard = { title: string; tells: string; body: React.ReactNode };
function RsbAppScene({ id, eyebrow, name, status, color, split, problem, does, who, cards, coming, note, closing }: { id: "practice" | "nova"; eyebrow: string; name: string; status: string; color: string; split: [number, number]; problem: string; does: string; who: string; cards: RsbAppCard[]; coming: string; note: string; closing: string }) {
  const T = RSB_APP_T;
  const sc = accStatusColor(status);
  const label = (text: string, c: string) => <strong style={{ display: "block", fontFamily: MONO, fontSize: 19, lineHeight: "26px", fontWeight: 700, letterSpacing: 1, color: c }}>{text}</strong>;
  const body: React.CSSProperties = { margin: 0, fontSize: 26, lineHeight: "35px", color: "#E2EAF2" };
  return (
    <div data-rsb-app={id} style={rsbCol}>
      <div data-eot-heading style={{ height: 112, flexShrink: 0 }}>
        <p style={{ margin: "0 0 10px", fontFamily: MONO, fontSize: 18, lineHeight: "24px", fontWeight: 600, letterSpacing: 1.4, textTransform: "uppercase", color: BOLT_COLOR, whiteSpace: "nowrap" }}>{eyebrow}</p>
        <div style={{ display: "flex", alignItems: "center", gap: 18, height: 62 }}>
          <h2 style={{ margin: 0, display: "flex", alignItems: "center", gap: 16, fontSize: 56, lineHeight: "62px", fontWeight: 700, letterSpacing: -1, color: "#FFFFFF", whiteSpace: "nowrap" }}><span aria-hidden="true" style={{ width: 24, height: 24, borderRadius: "50%", background: color }} />{name}</h2>
          <span data-rsb-app-pill style={{ display: "inline-flex", alignItems: "center", gap: 10, fontFamily: MONO, fontSize: 20, lineHeight: "26px", fontWeight: 700, color: sc, border: `2px solid ${sc}`, background: `${sc}1F`, borderRadius: 8, padding: "4px 14px" }}><span aria-hidden="true" style={{ width: 10, height: 10, borderRadius: "50%", background: sc }} />{status}</span>
          <span style={{ fontFamily: MONO, fontSize: 18, lineHeight: "24px", fontWeight: 700, letterSpacing: 1, color: "#E2EAF2", border: "2px solid #B8C8DA99", borderRadius: 6, padding: "4px 12px" }}>{"BUILT ON BOLT"}</span>
          <span style={{ flex: 1 }} />
          <span style={{ fontFamily: MONO, fontSize: 18, lineHeight: "24px", fontWeight: 700, letterSpacing: 1, color: "#BFDBFE", border: "2px solid #93C5FD", borderRadius: 6, padding: "4px 12px" }}>{"ILLUSTRATIVE DATA"}</span>
        </div>
      </div>
      <div style={{ flexShrink: 0, display: "grid", gridTemplateColumns: `minmax(0, ${split[0]}fr) minmax(0, ${split[1]}fr)`, gap: 28, marginTop: 6 }}>
        <p style={body}>{label("THE PROBLEM", "#FCA5A5")}{problem}</p>
        <p style={body}>{label("WHAT IT DOES", color)}{does}</p>
      </div>
      <div style={{ flex: "1 1 0", minHeight: 0, display: "grid", gridTemplateColumns: `repeat(${cards.length}, minmax(0, 1fr))`, gridTemplateRows: "minmax(0, 1fr)", gap: 18, marginTop: 20 }}>
        {cards.map((cd, i) => (
          <div key={cd.title} data-rsb-app-card className="bolt-anim" style={{ boxSizing: "border-box", minWidth: 0, borderRadius: 16, padding: "18px 20px", border: `2px solid ${color}77`, background: "rgba(16,34,66,0.75)", display: "grid", gridTemplateRows: "auto 236px minmax(0, 1fr)", ...rsbPlay("rsbRise", T.card0 + i * T.cardGap, T.cardMs) }}>
            <p style={{ margin: 0, fontSize: 28, lineHeight: "36px", fontWeight: 700, color: "#FFFFFF" }}>{cd.title}</p>
            <div style={{ display: "flex", alignItems: "center", minWidth: 0 }}>{cd.body}</div>
            <p style={{ margin: "8px 0 0", fontSize: 22, lineHeight: "30px", color: "#E2EAF2", alignSelf: "start" }}><strong style={{ color }}>{`What this tells ${who}: `}</strong>{cd.tells}</p>
          </div>
        ))}
      </div>
      <div className="bolt-anim" data-rsb-app-coming style={{ flexShrink: 0, display: "flex", alignItems: "center", gap: 18, marginTop: 16, ...rsbPlay("rsbRise", T.coming, T.lateMs) }}>
        <span style={{ fontFamily: MONO, fontSize: 20, lineHeight: "26px", fontWeight: 700, color: "#E2EAF2", border: "2px solid #E2EAF2", borderRadius: 8, padding: "4px 12px" }}>{"COMING"}</span>
        <span style={{ fontSize: 26, lineHeight: "34px", color: "#FFFFFF" }}>{coming}</span>
        <span style={{ flex: 1 }} />
        <span style={{ fontSize: 19, lineHeight: "26px", color: "#E2EAF2", whiteSpace: "nowrap" }}>{note}</span>
      </div>
      <p className="bolt-anim" data-rsb-app-closing style={{ flexShrink: 0, margin: "12px 0 0", fontSize: 28, lineHeight: "36px", fontWeight: 600, color: "#FFFFFF", ...rsbPlay("rsbRise", T.closing, T.lateMs) }}>{closing}</p>
    </div>
  );
}
const rsbAppBig = (v: React.ReactNode, unit?: string) => <p style={{ margin: 0, fontFamily: MONO, fontSize: 88, lineHeight: "88px", fontWeight: 700, color: "#FFFFFF", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{v}{unit && <span style={{ fontSize: 34 }}>{unit}</span>}</p>;
const rsbWhole = (n: number) => String(Math.round(n));

// r-practice: the Accelerate deck's PracticeEdge slide with its coral colour and its figures, worded for an internal room.
// The bars grow one by one (the coral bar last), the three numbers count up and the inventory marker slides to 18.
const RSB_PRACTICE_T = { bar0: 500, barGap: 180, barMs: 450, barLabel: 220, count: [700, 850, 1000], markerMs: 900 };
const rsbPracticeTrend = [38, 44, 51, 57];
function RsbPractice() {
  const c = ACC_PRODUCT_COLORS.practice;
  const T = RSB_PRACTICE_T;
  const card = eotProofCards.find((x) => x.id === "practice") ?? eotProofCards[0];
  const count = (to: number, i: number) => <RsbCount to={to} delay={T.count[i]} ms={RSB_APP_T.countMs} fmt={rsbWhole} />;
  const cards: RsbAppCard[] = [
    { title: "Biosimilar adoption", tells: "How much of its eligible volume has moved to lower-cost biosimilars.", body: (
      <svg viewBox="0 0 300 170" width="100%" height="100%" aria-hidden="true">{rsbPracticeTrend.map((v, i) => <g key={i}><rect className="bolt-anim" style={{ transformBox: "fill-box", transformOrigin: "bottom", ...rsbPlay("rsbGrowY", T.bar0 + i * T.barGap, T.barMs) }} x={20 + i * 70} y={160 - v * 2.2} width="44" height={v * 2.2} rx="6" fill={i === rsbPracticeTrend.length - 1 ? c : "#64748B"} /><text className="bolt-anim" style={rsbPlay("eotFade", T.bar0 + i * T.barGap + T.barLabel, 240)} x={42 + i * 70} y={150 - v * 2.2} textAnchor="middle" fontSize="20" fontWeight="700" fill="#FFFFFF">{v + "%"}</text></g>)}</svg>
    ) },
    { title: "GPO rebate", tells: "Rebates its group purchasing organization (GPO) membership returned this quarter.", body: rsbAppBig(<>{"$"}{count(120, 0)}{"K"}</>) },
    { title: "MID performance", tells: "How much is filled by its medically integrated dispensing (MID) pharmacy, the one inside the practice.", body: rsbAppBig(<>{count(78, 1)}{"%"}</>) },
    { title: "Days of inventory", tells: "Whether stock on the shelf matches what it uses; target 14–21 days.", body: (
      <div style={{ width: "100%" }}>
        {rsbAppBig(count(18, 2), " days")}
        <div style={{ position: "relative", height: 14, borderRadius: 7, background: "rgba(226,234,242,0.15)", marginTop: 26 }}>
          <span style={{ position: "absolute", top: 0, bottom: 0, left: `${(14 / 30) * 100}%`, width: `${(7 / 30) * 100}%`, borderRadius: 7, background: `${c}88` }} />
          <span className="bolt-anim" data-rsb-marker style={{ position: "absolute", top: -9, width: 6, height: 32, marginLeft: -3, borderRadius: 3, background: "#FFFFFF", left: `${(18 / 30) * 100}%`, ...rsbPlay("rsbSlide", T.count[2], T.markerMs) }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontFamily: MONO, fontSize: 18, lineHeight: "24px", color: "#E2EAF2" }}><span>{"0"}</span><span>{"Target 14–21"}</span><span>{"30"}</span></div>
      </div>
    ) },
  ];
  return <RsbAppScene id="practice" eyebrow={rsbEyebrow("r-practice", "Customer engagement")} name={card.name} status={card.tag.split(" · ")[1]} color={c} split={[2, 3]} who="the practice" cards={cards}
    problem="The quarterly business review (QBR) is a static slide deck, out of date the day after it's presented."
    does="One live view of the partnership: purchasing, rebates and inventory, pulled automatically from eight to ten back-end systems. The rep presents it each quarter, and the practice can open it any day in between."
    coming="Asking questions about the data in plain English" note="Synthetic, rounded figures · most recent quarter" closing={rsbSegText(card.why)} />;
}

// r-nova: the same template in Nova's colour. Every figure is computed from NOVA_SPEND and novaBidRows, the constants
// NovaBidPanel reads, so the two always agree. The bar pairs grow category by category, the three numbers count up,
// and the savings card is last.
const RSB_NOVA_T = { row0: 500, rowGap: 200, pair: 100, barMs: 420, count: [900, 1100, 1400], pct: 2200 };
function RsbNova() {
  const c = NOVA_COLOR;
  const T = RSB_NOVA_T;
  const card = eotProofCards.find((x) => x.id === "nova") ?? eotProofCards[0];
  const competitor = novaBidRows.reduce((t, r) => t + r.competitor, 0);
  const mckesson = novaBidRows.reduce((t, r) => t + r.mckesson, 0);
  const advantage = mckesson - competitor;
  const pctOfSpend = ((advantage / NOVA_SPEND) * 100).toFixed(2) + "%";
  const top = Math.max(...novaBidRows.map((r) => Math.max(r.competitor, r.mckesson)));
  const millions = (to: number, i: number) => <>{"$"}<RsbCount to={to} delay={T.count[i]} ms={RSB_APP_T.countMs} fmt={(n) => (n / 1000000).toFixed(2)} />{"M"}</>;
  const bar = (v: number, fill: string, at: number) => <span aria-hidden="true" className="bolt-anim" style={{ display: "block", height: 10, width: `${(v / top) * 100}%`, minWidth: 3, borderRadius: 4, background: fill, transformOrigin: "left center", ...rsbPlay("rsbGrowX", at, T.barMs) }} />;
  const key = (fill: string, text: string) => <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}><span aria-hidden="true" style={{ width: 14, height: 8, borderRadius: 4, background: fill }} />{text}</span>;
  const cards: RsbAppCard[] = [
    { title: "Offer by category", tells: "Where the McKesson proposal beats the competitor's offer, line by line.", body: (
      <div data-rsb-nova-bars style={{ width: "100%", display: "grid", gap: 6 }}>
        {novaBidRows.map((r, i) => (
          <div key={r.category} style={{ display: "grid", gap: 3 }}>
            <span className="bolt-anim" style={{ fontSize: 18, lineHeight: "21px", color: "#E2EAF2", whiteSpace: "nowrap", ...rsbPlay("eotFade", T.row0 + i * T.rowGap, 240) }}>{r.category}</span>
            {bar(r.competitor, "#94A3B8", T.row0 + i * T.rowGap)}
            {bar(r.mckesson, c, T.row0 + i * T.rowGap + T.pair)}
          </div>
        ))}
        <div style={{ display: "flex", gap: 18, marginTop: 8, fontSize: 18, lineHeight: "22px", color: "#E2EAF2" }}>{key("#94A3B8", "Competitor")}{key(c, "McKesson")}</div>
      </div>
    ) },
    { title: "Competitor package", tells: "What the practice is being offered today.", body: <span data-rsb-nova-num="competitor">{rsbAppBig(millions(competitor, 0))}</span> },
    { title: "McKesson package", tells: "The total value of the proposal Nova builds.", body: <span data-rsb-nova-num="mckesson">{rsbAppBig(millions(mckesson, 1))}</span> },
    { title: "Savings advantage", tells: "How much better off the practice is with McKesson, in dollars and as a share of annual spend.", body: (
      <div>
        <span data-rsb-nova-num="advantage">{rsbAppBig(<>{"$"}<RsbCount to={advantage} delay={T.count[2]} ms={RSB_APP_T.countMs} fmt={(n) => String(Math.round(n / 1000))} />{"K"}</>)}</span>
        <p className="bolt-anim" data-rsb-nova-num="pct" style={{ margin: "14px 0 0", fontSize: 24, lineHeight: "32px", color: "#E2EAF2", ...rsbPlay("eotFade", T.pct, 240) }}><strong style={{ fontFamily: MONO, color: "#FFFFFF" }}>{pctOfSpend}</strong>{" of annual spend"}</p>
      </div>
    ) },
  ];
  return <RsbAppScene id="nova" eyebrow={rsbEyebrow("r-nova", "Pricing")} name={card.name} status={card.tag.split(" · ")[1]} color={c} split={[1, 1]} who="the analyst" cards={cards}
    problem="Pricing analysts build each deal model in Excel on their own laptops. It is slow, hard to audit, and the know-how leaves when people do."
    does={rsbSegText(card.what) + " One source of price for every Bolt app."}
    coming="AI pricing recommendations, subject to AI review board approval" note="Synthetic, rounded figures · sample practice" closing={rsbSegText(card.why)} />;
}

// r-engage: the engagement matrix, drawn larger so its smallest text clears the deck's 16px floor
const RSB_ENGAGE_ZOOM = 1.2;
function RsbEngage() {
  return (
    <div style={rsbCol}>
      <EotHeading eyebrow={rsbEyebrow("r-engage", "How to engage")} title="Four ways to work with Bolt." />
      <div className="bolt-anim" style={{ ...rsbCol, gap: 18, ...eotEnter(80) }}>
        <div data-rsb-engage style={{ flex: "1 1 0", minHeight: 0, position: "relative" }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: (EOT_CANVAS_W - 96) / RSB_ENGAGE_ZOOM, transform: `scale(${RSB_ENGAGE_ZOOM})`, transformOrigin: "0 0" }}><BoltEngagementMatrix compact scaled /></div>
        </div>
        <div style={{ flexShrink: 0, display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 18 }}>
          {["No chargeback to build.", "Build around the customer, not the org chart."].map((t) => (
            <p key={t} data-rsb-engage-line style={{ margin: 0, padding: "12px 24px", borderRadius: 12, fontSize: 26, lineHeight: "34px", fontWeight: 700, color: "#FFFFFF", background: "#0F2A52", border: "1px solid #B8C8DA33", borderLeft: `4px solid ${BOLT_COLOR}` }}>{t}</p>
          ))}
        </div>
      </div>
    </div>
  );
}

// r-title: the three words arrive 350ms apart, then the stack assembles. Its still end state is the reference frame for the
// opening film's end card, so the layout here is fixed: change it and the film's end card has to be matched again.
const RSB_TITLE_T = { word0: 150, gap: 350, rest: 1100, stack: 1250 };
function RsbTitle() {
  const reduced = useEotReduced();
  const [stack, setStack] = useState(reduced);
  useEffect(() => {
    if (reduced) { setStack(true); return; }
    setStack(false);
    const id = window.setTimeout(() => setStack(true), RSB_TITLE_T.stack);
    return () => window.clearTimeout(id);
  }, [reduced]);
  const word = (text: string, i: number, color: string) => <span className="bolt-anim" data-rsb-word style={{ display: "block", color, ...eotEnter(RSB_TITLE_T.word0 + i * RSB_TITLE_T.gap, 300) }}>{text}</span>;
  return (
    <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div data-rsb-opener style={{ width: "100%", display: "flex", gap: 64, alignItems: "center" }}>
        <div style={{ flex: "1 1 0", minWidth: 0 }}>
          <p className="bolt-anim" style={{ fontFamily: MONO, fontSize: 20, lineHeight: "26px", fontWeight: 600, letterSpacing: 1.4, textTransform: "uppercase", color: BOLT_COLOR, margin: "0 0 18px", ...eotEnter(0) }}>{"Technology update · January 2027"}</p>
          <h2 aria-label="Ready, Set, Bolt." style={{ fontSize: 128, lineHeight: "124px", fontWeight: 700, letterSpacing: -3, whiteSpace: "nowrap", margin: 0 }}>
            {word("Ready,", 0, "#FFFFFF")}{word("Set,", 1, "#FFFFFF")}{word("Bolt.", 2, BOLT_COLOR)}
          </h2>
          <div className="bolt-anim" style={eotEnter(RSB_TITLE_T.rest)}>
            <p style={{ fontSize: 30, lineHeight: "42px", color: "#D0DAE6", margin: "28px 0 0", maxWidth: 760, textWrap: "balance" }}>{"How Provider Solutions builds software in weeks, with safeguards built in."}</p>
            <div style={{ marginTop: 40, display: "flex", alignItems: "stretch", gap: 20 }}>
              <span aria-hidden="true" style={{ width: 4, borderRadius: 2, background: BOLT_COLOR }} />
              <div>
                <p style={{ margin: 0, fontSize: 28, lineHeight: "36px", fontWeight: 700, color: "#FFFFFF" }}>{"Dan Lodder"}</p>
                <p style={{ margin: "2px 0 0", fontSize: 22, lineHeight: "30px", color: "#FFFFFF" }}>{"Vice President, Provider Technology"}</p>
                <p style={{ margin: "2px 0 0", fontSize: 22, lineHeight: "30px", color: "#D0DAE6" }}>{"McKesson"}</p>
              </div>
            </div>
          </div>
        </div>
        <div data-rsb-stack style={{ flex: "0 0 760px", aspectRatio: "326 / 266" }}>
          {stack && <div className="bolt-anim" style={{ animation: "eotFade 220ms ease-out both" }}><EotStack width={760} assemble /></div>}
        </div>
      </div>
    </div>
  );
}

// r-ship: "How long to ship a business app?", rebuilt in the EOT canvas. It builds on entry: era rows top to bottom
// (name, bar, duration), the AI-assisted row last with one glow on its duration, then the four dated cards.
// Every string below was copied on Dec 24, 2026 from the standalone Accelerate deck (accelerate-2026, section 02).
// This repo's accEras and accInflections are an older copy and are not used here.
const rsbShipEras: { era: string; years: string; ship: string; w: number }[] = [
  { era: "Mainframe", years: "1960s–80s", ship: "Years", w: 100 },
  { era: "PC / client-server", years: "1980s–90s", ship: "12–18 months", w: 46 },
  { era: "Web / SaaS", years: "2000s", ship: "Quarters", w: 24 },
  { era: "Cloud / agile", years: "2010s", ship: "Months", w: 11 },
  { era: "AI-assisted", years: "2023 → now", ship: "Days to weeks", w: 3.5 },
];
const rsbShipCards: { when: string; text: string }[] = [
  { when: "Nov 2022", text: "ChatGPT puts conversational AI in everyone's hands." },
  { when: "2022–24", text: "Coding assistants suggest code as developers type." },
  { when: "2024", text: "Reasoning models work through a problem step by step before answering." },
  { when: "2025–26", text: "Agents arrive: AI that takes actions to finish multi-step tasks, including writing and testing software." },
];
const RSB_SHIP_TAG = "ILLUSTRATIVE TIMINGS";
// Milliseconds. Rows start 320 apart; in a row the bar starts 60 after the name and the duration 400 after it.
const RSB_SHIP_T = { row0: 100, rowGap: 320, fade: 240, bar: 60, barMs: 420, ship: 400, glowMs: 700, cards: 2250, cardGap: 110, cardMs: 300 };
function RsbShip() {
  const T = RSB_SHIP_T;
  return (
    <div style={rsbCol}>
      <div style={{ position: "relative", flexShrink: 0 }}>
        <RsbHeading eyebrow={rsbEyebrow("r-ship", "The wait keeps shrinking")} title="How long to ship a business app?" />
        <span data-rsb-ship-tag style={{ position: "absolute", right: 0, top: 0, fontFamily: MONO, fontSize: 16, lineHeight: "22px", fontWeight: 600, letterSpacing: 1, color: "#D0DAE6", border: "1px solid #B8C8DA66", borderRadius: 6, padding: "3px 10px" }}>{RSB_SHIP_TAG}</span>
      </div>
      <div style={{ ...rsbCol, gap: 22 }}>
        <div style={{ flexShrink: 0, display: "grid", gap: 12 }}>
          {rsbShipEras.map((e, i) => {
            const last = i === rsbShipEras.length - 1;
            const t = T.row0 + i * T.rowGap;
            const ship = `eotFade ${T.fade}ms ${EOT_EASE} ${t + T.ship}ms both`;
            return (
              <div key={e.era} data-rsb-era style={{ display: "grid", gridTemplateColumns: "330px minmax(0, 1fr)", gap: 24, alignItems: "center", height: 78 }}>
                <div className="bolt-anim" style={rsbPlay("eotFade", t, T.fade)}>
                  <p style={{ margin: 0, fontSize: 32, lineHeight: "40px", fontWeight: 700, color: "#FFFFFF", whiteSpace: "nowrap" }}>{e.era}</p>
                  <p style={{ margin: 0, fontFamily: MONO, fontSize: 20, lineHeight: "26px", color: "#B8C8DA", whiteSpace: "nowrap" }}>{e.years}</p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                  {/* the bar's share of the track leaves room for the longest label beside the full-width bar */}
                  <span aria-hidden="true" data-rsb-era-bar className="bolt-anim" style={{ transformOrigin: "left center", ...rsbPlay("rsbGrowX", t + T.bar, T.barMs), flexShrink: 0, height: 58, width: `calc((100% - 240px) * ${e.w / 100})`, minWidth: 24, borderRadius: 8, background: last ? EOT_ORANGE : "linear-gradient(90deg, #475569, #94A3B8)" }} />
                  <span className="bolt-anim" data-rsb-era-ship style={{ fontSize: 34, lineHeight: "42px", fontWeight: 700, color: last ? EOT_ORANGE : "#FFFFFF", whiteSpace: "nowrap", animation: last ? `${ship}, rsbGlow ${T.glowMs}ms ease-out ${t + T.bar + T.barMs}ms both` : ship }}>{e.ship}</span>
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ flex: "1 1 0", minHeight: 0, display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 18 }}>
          {rsbShipCards.map((c, j) => (
            <div key={c.when} data-rsb-ship-card className="bolt-anim" style={{ ...EOT_SURFACE, padding: "20px 24px", display: "flex", flexDirection: "column", justifyContent: "center", ...rsbPlay("rsbRise", T.cards + j * T.cardGap, T.cardMs) }}>
              <p style={{ margin: 0, fontFamily: MONO, fontSize: 20, lineHeight: "26px", fontWeight: 600, letterSpacing: 0.6, color: BOLT_COLOR }}>{c.when}</p>
              <p style={{ margin: "8px 0 0", fontSize: 26, lineHeight: "35px", color: "#FFFFFF" }}>{c.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// r-next: where this is going. The three bodies are claims awaiting Dan's approval (spec 5), not sourced facts.
const rsbNextCols: { label: string; head: string; body: string }[] = [
  { label: "NOW · 2026", head: "Agents do multi-step work", body: "AI writes, tests and fixes software while a person reviews. At McKesson, business teams prototype on Bolt in weeks." },
  { label: "NEXT 12–18 MONTHS · EXPECTED", head: "Teams of agents, people directing", body: "Several agents work in parallel on larger jobs. People set the direction and approve the result. The scarce skill becomes describing the problem clearly." },
  { label: "3–5 YEARS · SPECULATION", head: "Software built to order", body: "Describe a need and get a governed tool the same day. This is a possibility, not a forecast." },
];
// Milliseconds: the cards, then the solid line, then the dashed segment (shorter, in the same time, so slower), then the bar
const RSB_NEXT_T = { card0: 100, cardGap: 220, cardMs: 300, line: 900, lineMs: 800, dash: 1700, dashMs: 800, dotMs: 160, bar: 2550, barMs: 300 };
function RsbNext() {
  // The rising line crosses the foot of the three cards: solid through now and next, dashed into the speculative column
  const W = EOT_CANVAS_W - 96, H = 150;
  const y = (x: number) => 124 - ((x - 60) / (W - 120)) * 100;
  const xs = [W / 6, W / 2, (5 * W) / 6];
  const split = W * 0.68;
  const T = RSB_NEXT_T;
  // Each segment is wiped in from the left; a dot fades in when the wipe's edge reaches it
  const solid = { a: W - 58, b: W - split - 3 };
  const dash = { a: W - split + 2, b: 0 };
  const dotAt = xs.map((x, i) => i < 2
    ? T.line + T.lineMs * rsbEaseTime((solid.a - (W - x)) / (solid.a - solid.b))
    : T.dash + T.dashMs * rsbEaseTime((dash.a - (W - x)) / (dash.a - dash.b)));
  const layer: React.CSSProperties = { position: "absolute", left: 0, bottom: 14, pointerEvents: "none" };
  const wipe = (seg: { a: number; b: number }, at: number, ms: number) => ({ ...layer, ["--rsb-a" as string]: `${seg.a}px`, ["--rsb-b" as string]: `${seg.b}px`, ...rsbPlay("rsbWipe", at, ms) }) as React.CSSProperties;
  return (
    <div style={rsbCol}>
      {/* the heading block at 46px: this title is too long for one line at 56px */}
      <RsbHeading eyebrow={rsbEyebrow("r-next", "Where this is going")} title="The hard part is moving from writing software to deciding what to build." size={46} />
      <div style={{ ...rsbCol, gap: 18 }}>
        <p style={{ margin: 0, flexShrink: 0, fontSize: 22, lineHeight: "30px", color: "#D0DAE6" }}>{"Agent: AI that takes actions with tools to finish a task, instead of only answering a question."}</p>
        <div style={{ position: "relative", flex: "1 1 0", minHeight: 0, display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 18 }}>
          {rsbNextCols.map((c, i) => (
            <div key={c.label} data-rsb-next-col className="bolt-anim" style={{ ...EOT_SURFACE, borderStyle: i === 2 ? "dashed" : "solid", padding: "26px 28px", ...rsbPlay("rsbRise", T.card0 + i * T.cardGap, T.cardMs) }}>
              <p style={{ margin: 0, fontFamily: MONO, fontSize: 19, lineHeight: "26px", fontWeight: 600, letterSpacing: 1, color: i === 2 ? "#B8C8DA" : BOLT_COLOR }}>{c.label}</p>
              <p style={{ margin: "16px 0 0", fontSize: 40, lineHeight: "48px", fontWeight: 700, letterSpacing: -0.6, color: "#FFFFFF" }}>{c.head}</p>
              <p style={{ margin: "16px 0 0", fontSize: 26, lineHeight: "37px", color: "#D0DAE6" }}>{c.body}</p>
            </div>
          ))}
          <svg aria-hidden="true" className="bolt-anim" data-rsb-next-line="solid" viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={wipe(solid, T.line, T.lineMs)}>
            <path d={`M 60 ${y(60)} L ${split} ${y(split)}`} fill="none" stroke={BOLT_COLOR} strokeWidth={2.5} strokeLinecap="round" />
          </svg>
          <svg aria-hidden="true" className="bolt-anim" data-rsb-next-line="dashed" viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={wipe(dash, T.dash, T.dashMs)}>
            <path d={`M ${split} ${y(split)} L ${W - 60} ${y(W - 60)}`} fill="none" stroke={BOLT_COLOR} strokeWidth={2.5} strokeLinecap="round" strokeDasharray="3 9" />
          </svg>
          <svg aria-hidden="true" viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={layer}>
            {xs.map((x, i) => <circle key={x} className="bolt-anim" cx={x} cy={y(x)} r={7} fill={i === 2 ? "#0B1A33" : BOLT_COLOR} stroke={BOLT_COLOR} strokeWidth={2.5} style={rsbPlay("eotFade", Math.round(dotAt[i]), T.dotMs)} />)}
          </svg>
        </div>
        <div className="bolt-anim" data-rsb-next-bar style={{ flexShrink: 0, ...rsbPlay("rsbRise", T.bar, T.barMs) }}><EotBar tone="white" text="When building gets cheap, what matters is choosing well and keeping it safe." /></div>
      </div>
    </div>
  );
}

// r-outside: six rows, the same concern outside a governed platform and on Bolt
const rsbOutsideRows: [string, string][] = [
  ["Runs on a laptop, or is emailed as a file", "Hosted in governed cloud environments, defined in code"],
  ["Passwords and keys sit in files", "Secrets kept in a vault; a secret in code is a hard block"],
  ["No login, or access by shared link", "One sign-in, permissions feature by feature, open links blocked"],
  ["Built with real customer or patient data", "Built with synthetic data; real data only after Compliance clears it"],
  ["Logic lives in a spreadsheet or one person's head", "Logic written in a spec, tested, and traceable to code"],
  ["No review and no record of changes", "A reviewer gate and a record of every change"],
];
function RsbOutside() {
  const cell: React.CSSProperties = { boxSizing: "border-box", minHeight: 0, display: "flex", alignItems: "center", padding: "0 26px", borderRadius: 12, fontSize: 25, lineHeight: "33px", textWrap: "balance" };
  return (
    <div style={rsbCol}>
      <EotHeading eyebrow={rsbEyebrow("r-outside", "Outside Bolt, and on Bolt")} title="One governed path replaces one-off tools." />
      <div style={{ ...rsbCol, gap: 12 }}>
        <div className="bolt-anim" style={{ flexShrink: 0, display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 18, ...eotEnter(80) }}>
          <p style={{ margin: 0, padding: "0 26px", display: "flex", alignItems: "baseline", gap: 14 }}><span style={{ fontSize: 26, lineHeight: "34px", fontWeight: 700, color: "#D0DAE6" }}>{"Outside a governed platform"}</span><span style={{ fontSize: 18, lineHeight: "24px", color: "#B8C8DA" }}>{"Patterns seen in real project intakes"}</span></p>
          <p style={{ margin: 0, padding: "0 26px", fontSize: 26, lineHeight: "34px", fontWeight: 700, color: BOLT_COLOR }}>{"On Bolt"}</p>
        </div>
        <div style={{ flex: "1 1 0", minHeight: 0, display: "grid", gridTemplateRows: `repeat(${rsbOutsideRows.length}, minmax(0, 1fr))`, gap: 10 }}>
          {rsbOutsideRows.map(([outside, onBolt], i) => (
            <div key={outside} data-rsb-outside-row style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 18, minHeight: 0 }}>
              {/* rows arrive top to bottom, the left cell then the right; the last is still by about 1.4s */}
              <div className="bolt-anim" style={{ ...cell, color: "#D0DAE6", background: "rgba(184,200,218,0.08)", border: "1px solid #B8C8DA33", ...eotEnter(160 + i * 180) }}>{outside}</div>
              <div className="bolt-anim" style={{ ...cell, fontWeight: 600, color: "#FFFFFF", background: "rgba(45,212,191,0.1)", border: "1px solid rgba(45,212,191,0.4)", ...eotEnter(250 + i * 180) }}>{onBolt}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// r-path: six safeguards as lanes. One app tile passes through them once (about 2.4s), each lane lighting as the tile
// reaches it; the tile comes to rest at the right with the scene's one orange outline. Motion off: all lit, tile at rest.
const rsbPathLanes: { head: string; text: string }[] = [
  { head: "A written spec", text: "Every app starts as a written description. AI generates the code from it; nobody patches code by hand." },
  { head: "AI inside fixed limits", text: "AI works on one small feature at a time, inside hard size limits." },
  { head: "Automated checks", text: "Eight automated gates check security, design and quality. Tests are written before the code." },
  { head: "One sign-in", text: "Apps use the platform's sign-in and roles. They cannot build their own." },
  { head: "Synthetic data", text: "Builders work with synthetic data. Real data enters only after Compliance clears it." },
  { head: "A record of every change", text: "Each change is tied to a session, a reviewer and the spec." },
];
const RSB_PATH = { start: 500, ms: 2400, exit: 178, gap: 12, tile: 60, rail: 54 };
function RsbPath({ still }: { still: boolean }) {
  const reduced = useEotReduced() || still;
  const [t, setT] = useState(reduced ? 1 : 0);
  useEffect(() => {
    if (reduced) { setT(1); return; }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.max(0, Math.min(1, (now - start - RSB_PATH.start) / RSB_PATH.ms));
      setT(p);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    setT(0);
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);
  const P = RSB_PATH, n = rsbPathLanes.length;
  const W = EOT_CANVAS_W - 96;
  const lanesW = W - P.exit - P.gap;
  const laneW = (lanesW - (n - 1) * P.gap) / n;
  const x0 = -P.tile, x1 = lanesW + P.gap + (P.exit - P.tile) / 2;
  const x = x0 + (x1 - x0) * t;
  const done = t >= 1;
  return (
    <div style={rsbCol}>
      <EotHeading eyebrow={rsbEyebrow("r-path", "The safe path")} title="Every app moves through the same six safeguards." />
      <div className="bolt-anim" style={{ ...rsbCol, gap: 14, ...eotEnter(80) }}>
        <p style={{ margin: 0, flexShrink: 0, fontSize: 20, lineHeight: "28px", color: "#D0DAE6" }}>{"Like a distribution center: every product moves through the same receiving, checks and shipping lanes, whatever is in the box."}</p>
        <div data-rsb-path={done ? "done" : "running"} style={{ position: "relative", flex: "1 1 0", minHeight: 0, display: "flex", gap: P.gap }}>
          {rsbPathLanes.map((l, i) => {
            const left = i * (laneW + P.gap);
            const lit = reduced || x + P.tile / 2 >= left + laneW / 2;
            return (
              <div key={l.head} className="bolt-anim" data-rsb-lane={lit ? "lit" : "dim"} style={{ ...EOT_SURFACE, flex: `0 0 ${laneW}px`, minWidth: 0, padding: `${P.rail * 2 + 6}px 18px 20px`, borderColor: lit ? BOLT_COLOR : "#B8C8DA33", background: lit ? "rgba(45,212,191,0.1)" : "rgba(16,34,66,0.6)", transition: "border-color 200ms ease-out, background-color 200ms ease-out" }}>
                <p style={{ margin: 0, fontFamily: MONO, fontSize: 20, lineHeight: "26px", fontWeight: 600, color: BOLT_COLOR }}>{"0" + (i + 1)}</p>
                <p style={{ margin: "8px 0 0", fontSize: 30, lineHeight: "36px", fontWeight: 700, color: "#FFFFFF" }}>{l.head}</p>
                <p style={{ margin: "14px 0 0", fontSize: 24, lineHeight: "34px", color: "#D0DAE6" }}>{l.text}</p>
              </div>
            );
          })}
          {/* the rail the tile travels on, with one node per lane */}
          <span aria-hidden="true" style={{ position: "absolute", left: 0, top: P.rail, width: x1 + P.tile / 2, borderTop: "2px dashed #B8C8DA55" }} />
          {rsbPathLanes.map((l, i) => {
            const cx = i * (laneW + P.gap) + laneW / 2;
            const lit = reduced || x + P.tile / 2 >= cx;
            return <span key={l.head} aria-hidden="true" className="bolt-anim" style={{ position: "absolute", left: cx - 9, top: P.rail - 8, width: 18, height: 18, boxSizing: "border-box", borderRadius: "50%", border: `2px solid ${lit ? BOLT_COLOR : "#B8C8DA"}`, background: lit ? BOLT_COLOR : "#0B1A33", transition: "background-color 200ms ease-out, border-color 200ms ease-out" }} />;
          })}
          <span data-rsb-tile aria-hidden="true" style={{ position: "absolute", left: 0, top: P.rail + 1 - P.tile / 2, width: P.tile, height: P.tile, boxSizing: "border-box", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", background: "#0F2A52", border: `3px solid ${done ? EOT_ORANGE : "#B8C8DA"}`, transform: `translateX(${x}px)`, opacity: Math.min(1, t * 12 + (reduced ? 1 : 0)), boxShadow: "0 4px 14px rgba(0,0,0,0.35)" }}><BoltGlyphIcon kind="app" size={32} color="#FFFFFF" /></span>
          <p className="bolt-anim" data-rsb-governed style={{ position: "absolute", left: lanesW + P.gap, top: P.rail + P.tile / 2 + 12, width: P.exit, margin: 0, textAlign: "center", fontSize: 22, lineHeight: "28px", fontWeight: 700, color: "#FFFFFF", opacity: done ? 1 : 0, transition: "opacity 220ms ease-out" }}>{"Governed app"}</p>
        </div>
        <p data-rsb-data-strip style={{ margin: 0, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 12, height: 54, boxSizing: "border-box", borderRadius: 12, fontSize: 22, lineHeight: "28px", fontWeight: 600, color: "#FFFFFF", background: "rgba(52,211,153,0.12)", border: "1px solid rgba(52,211,153,0.5)" }}><BoltGlyphIcon kind="db" size={24} color="#34D399" />{"Bolt Data · one governed data layer under every app"}</p>
      </div>
    </div>
  );
}

// r-status: what blocks today (the deck's only green) and what is being tightened
const rsbBlocksToday = [
  "Code that does not match its approved spec is blocked.",
  "Every feature has hard size limits.",
  "Raw database queries, secrets in code and unsafe page content are blocked.",
  "Tests come first, with minimum coverage on every feature.",
  "A builder's change needs a reviewer's approval and cannot go straight to staging or production.",
  "An API with no permission check is blocked.",
];
const rsbTightening = [
  "Enterprise sign-in with a second factor is built; password accounts are being retired.",
  "Some checks still report instead of block; they are being made blocking.",
  "Specs get locked before an app goes to pilot.",
  "Audit logging is being extended to every feature.",
  "Architecture and AI review board approvals, alerting, recovery tests and penetration tests.",
];
const RSB_GREEN = "#4ADE80";
// Milliseconds. The panels and their headings are there from the first frame; rows arrive 140 apart, left column then
// right, each glyph drawing itself as its text fades in; the footer line is last.
const RSB_STATUS_T = { row0: 150, rowGap: 140, drawMs: 220, fade: 240, footGap: 200 };
function RsbStatus() {
  const T = RSB_STATUS_T;
  const draw = (at: number): React.CSSProperties => ({ animation: `rsbDraw ${T.drawMs}ms ${EOT_EASE} ${at}ms both, eotFade 60ms linear ${at}ms both` });
  const glyphBox = { "aria-hidden": true, focusable: false, width: 28, height: 28, viewBox: "0 0 24 24", style: { flexShrink: 0, marginTop: 4 } } as const;
  const check = (at: number) => <svg {...glyphBox}><path className="bolt-anim" pathLength={1} d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke={RSB_GREEN} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" style={draw(at)} /></svg>;
  const ring = (at: number) => <svg {...glyphBox}><circle className="bolt-anim" pathLength={1} cx="12" cy="12" r="6.5" fill="none" stroke="#B8C8DA" strokeWidth="2.2" style={draw(at)} /></svg>;
  const column = (head: string, sub: string | null, items: string[], glyph: (at: number) => React.ReactNode, kind: string, t0: number) => (
    <div data-rsb-status={kind} style={{ ...EOT_SURFACE, minWidth: 0, minHeight: 0, padding: "24px 28px", display: "flex", flexDirection: "column" }}>
      <p style={{ margin: 0, flexShrink: 0, fontSize: 30, lineHeight: "38px", fontWeight: 700, color: "#FFFFFF" }}>{head}</p>
      {sub && <p data-rsb-plan style={{ margin: "4px 0 0", flexShrink: 0, fontSize: 20, lineHeight: "28px", color: "#B8C8DA" }}>{sub}</p>}
      <ul style={{ listStyle: "none", margin: 0, padding: 0, flex: 1, minHeight: 0, display: "flex", flexDirection: "column", justifyContent: "space-evenly" }}>
        {items.map((t, i) => <li key={t} data-rsb-status-row style={{ display: "flex", gap: 14, alignItems: "flex-start", fontSize: 24, lineHeight: "33px", color: "#E2EAF2" }}>{glyph(t0 + i * T.rowGap)}<span className="bolt-anim" style={rsbPlay("eotFade", t0 + i * T.rowGap, T.fade)}>{t}</span></li>)}
      </ul>
    </div>
  );
  const right0 = T.row0 + rsbBlocksToday.length * T.rowGap;
  const foot = right0 + (rsbTightening.length - 1) * T.rowGap + T.fade + T.footGap;
  return (
    <div style={rsbCol}>
      <RsbHeading eyebrow={rsbEyebrow("r-status", "Where it stands")} title="Built to be safe, and getting stricter." />
      <div style={{ ...rsbCol, gap: 16 }}>
        <div style={{ flex: "1 1 0", minHeight: 0, display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gridTemplateRows: "minmax(0, 1fr)", gap: 18 }}>
          {column("Blocks unsafe work today", null, rsbBlocksToday, check, "today", T.row0)}
          {column("Being tightened now", RSB_CONFIG.namePlan ? "Tracked in the CIO's 90-day plan" : null, rsbTightening, ring, "tightening", right0)}
        </div>
        <p className="bolt-anim" data-rsb-status-foot style={{ margin: 0, flexShrink: 0, fontSize: 20, lineHeight: "28px", color: "#D0DAE6", ...rsbPlay("eotFade", foot, T.fade) }}>{"No AI models run inside any Bolt app today."}</p>
      </div>
    </div>
  );
}

// r-ask: the goal with the EOT deck's "what it takes to scale" lines (eotScaleNeeds), and the ask.
// The contact line comes from NEXT_PUBLIC_RSB_CONTACT, set in Vercel; no address is written in this file.
const RSB_CONTACT = process.env.NEXT_PUBLIC_RSB_CONTACT || "Email Dan Lodder";
function RsbAsk() {
  return (
    <div style={rsbCol}>
      <p className="bolt-anim" style={{ margin: "0 0 20px", flexShrink: 0, fontFamily: MONO, fontSize: 18, lineHeight: "24px", fontWeight: 600, letterSpacing: 1.4, textTransform: "uppercase", color: BOLT_COLOR, whiteSpace: "nowrap", ...eotEnter(0) }}>{rsbEyebrow("r-ask", "What's next")}</p>
      <div className="bolt-anim" style={{ flex: "1 1 0", minHeight: 0, display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)", gridTemplateRows: "minmax(0, 1fr)", gap: 18, ...eotEnter(80) }}>
        <div data-rsb-goal style={{ ...EOT_SURFACE, padding: "36px 44px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <p style={{ margin: 0 }}>
            <span style={{ display: "block", fontSize: 232, lineHeight: "208px", fontWeight: 700, letterSpacing: -6, color: BOLT_COLOR, fontVariantNumeric: "tabular-nums" }}>{"20"}</span>
            <span style={{ display: "block", marginTop: 14, fontSize: 48, lineHeight: "56px", fontWeight: 700, color: "#FFFFFF", whiteSpace: "nowrap" }}>{"live apps by end of FY27"}</span>
          </p>
          <p style={{ margin: "36px 0 18px", fontFamily: MONO, fontSize: 18, lineHeight: "24px", fontWeight: 600, letterSpacing: 1.2, textTransform: "uppercase", color: "#B8C8DA" }}>{"What it takes to scale"}</p>
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 18 }}>
            {eotScaleNeeds.map((t) => (
              <li key={t} style={{ display: "flex", gap: 14, alignItems: "flex-start", fontSize: 26, lineHeight: "35px", color: "#D0DAE6" }}>
                <span aria-hidden="true" style={{ flexShrink: 0, width: 8, height: 8, marginTop: 14, borderRadius: "50%", background: BOLT_COLOR }} />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>
        <div data-rsb-ask style={{ boxSizing: "border-box", borderRadius: 12, border: `3px solid ${EOT_ORANGE}`, background: "rgba(16,34,66,0.6)", padding: "36px 44px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <p style={{ margin: 0, fontSize: 68, lineHeight: "76px", fontWeight: 700, letterSpacing: -1.4, color: "#FFFFFF", textWrap: "balance" }}>{"Who are the builders in your organization?"}</p>
          <p style={{ margin: "28px 0 0", fontSize: 30, lineHeight: "42px", color: "#D0DAE6", textWrap: "balance" }}>{"Send me their names and we will bring them into the Bolt Community."}</p>
          <p data-rsb-contact style={{ margin: "36px 0 0", fontSize: 28, lineHeight: "36px", fontWeight: 700, color: "#FFFFFF" }}>{RSB_CONTACT}</p>
        </div>
      </div>
    </div>
  );
}

// r-titan: the policy-change feed from the Accelerate deck (accTitanChanges), redrawn in the EOT canvas with internal copy.
// It plays its two changes once on entry and then holds; motion off shows both finished rule cards. AccTitan is not used or edited.
const RSB_TITAN_T = { start: 700, beat: 2600, mark: 450, row: 600, gap: 200 };
function rsbMarkDoc(doc: string, hl: (string | null)[]) {
  const hits = hl.map((h, i) => (h ? { i, at: doc.indexOf(h), len: h.length } : null)).filter((v): v is { i: number; at: number; len: number } => !!v && v.at >= 0).sort((a, b) => a.at - b.at);
  const out: React.ReactNode[] = [];
  let pos = 0;
  hits.forEach((h) => {
    if (h.at < pos) return;
    out.push(doc.slice(pos, h.at));
    out.push(<span key={h.i} className="bolt-anim" data-rsb-mark style={{ borderRadius: 4, backgroundColor: "rgba(45,212,191,0.3)", color: "#FFFFFF", animation: `rsbMark 300ms ease-out ${RSB_TITAN_T.mark + h.i * RSB_TITAN_T.gap}ms both` }}>{doc.slice(h.at, h.at + h.len)}</span>);
    pos = h.at + h.len;
  });
  out.push(doc.slice(pos));
  return out;
}
function RsbTitan({ still }: { still: boolean }) {
  const reduced = useEotReduced() || still;
  const n = accTitanChanges.length;
  const [beat, setBeat] = useState(reduced ? n : 0);
  useEffect(() => {
    if (reduced) { setBeat(n); return; }
    setBeat(0);
    const ids = accTitanChanges.map((_, i) => window.setTimeout(() => setBeat(i + 1), RSB_TITAN_T.start + i * RSB_TITAN_T.beat));
    return () => ids.forEach((id) => window.clearTimeout(id));
  }, [reduced, n]);
  const label = (text: string) => <span style={{ display: "block", fontFamily: MONO, fontSize: 16, lineHeight: "20px", fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: BOLT_COLOR, marginBottom: 4 }}>{text}</span>;
  const body: React.CSSProperties = { margin: 0, fontSize: 22, lineHeight: "31px", color: "#D0DAE6" };
  const tick = <svg aria-hidden="true" focusable="false" width="18" height="18" viewBox="0 0 24 24" style={{ flexShrink: 0 }}><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke={BOLT_COLOR} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
  return (
    <div style={rsbCol}>
      <EotHeading eyebrow={rsbEyebrow("r-titan", "AI inside the product")} title="Titan reads payer policies so changes are not missed." />
      <div className="bolt-anim" data-rsb-titan={beat >= n ? "done" : "running"} style={{ ...rsbCol, gap: 16, ...eotEnter(80) }}>
        <div style={{ flex: "1 1 0", minHeight: 0, display: "grid", gridTemplateColumns: "380px minmax(0, 1fr)", gridTemplateRows: "minmax(0, 1fr)", gap: 20 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 22, paddingTop: 4 }}>
            <div>{rsbMonoTag("Payer policy · Not built on Bolt", "#D0DAE6", "#B8C8DA66")}</div>
            <p style={body}>{label("The problem")}{"Payer drug policies were checked by hand each quarter, so mid-quarter changes were missed, causing denials and delays."}</p>
            <p style={body}>{label("What it does")}{"Reads payer policy documents and turns each change into structured rules, linked to the source."}</p>
          </div>
          <div style={{ minHeight: 0, display: "grid", gridTemplateRows: `repeat(${n}, minmax(0, 1fr))`, gap: 16 }}>
            {accTitanChanges.map((ch, i) => {
              const on = i < beat;
              return (
                <div key={ch.payer} data-rsb-rule={on ? "done" : "waiting"} style={{ minHeight: 0, display: "grid", gridTemplateColumns: "minmax(0, 1.12fr) 40px minmax(0, 1fr)", gap: 16 }}>
                  <div data-rsb-titan-doc className="bolt-anim" style={{ ...EOT_SURFACE, position: "relative", overflow: "hidden", background: "#071226", padding: "20px 24px", opacity: on || i === beat ? 1 : 0.45, transition: "opacity 200ms ease-out" }}>
                    <p style={{ margin: 0, fontFamily: MONO, fontSize: 17, lineHeight: "24px", fontWeight: 600, letterSpacing: 0.6, color: on ? BOLT_COLOR : "#B8C8DA" }}>{(on ? "POLICY CHANGE DETECTED · " : "") + ch.payer.toUpperCase()}</p>
                    <p style={{ margin: "14px 0 0", fontFamily: MONO, fontSize: 22, lineHeight: "36px", color: "#E2EAF2" }}>{on ? rsbMarkDoc(ch.doc, ch.hl) : ch.doc}</p>
                    {on && !reduced && <span aria-hidden="true" className="bolt-anim" style={{ position: "absolute", left: 0, right: 0, top: "100%", height: 70, background: "linear-gradient(transparent, rgba(45,212,191,0.28), transparent)", animation: "rsbScan 900ms ease-in-out 1 both" }} />}
                  </div>
                  <svg aria-hidden="true" focusable="false" width="40" height="40" viewBox="0 0 24 24" style={{ alignSelf: "center" }}><path d="M4 12h16m-6-6 6 6-6 6" fill="none" stroke={on ? BOLT_COLOR : "#7F93AE"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  <div className="bolt-anim" style={{ ...EOT_SURFACE, padding: "20px 24px", display: "flex", flexDirection: "column", justifyContent: "center", borderColor: on ? BOLT_COLOR : "#B8C8DA33", background: on ? "rgba(45,212,191,0.08)" : "rgba(16,34,66,0.6)", transition: "border-color 200ms ease-out, background-color 200ms ease-out" }}>
                    <p style={{ margin: "0 0 8px", fontFamily: MONO, fontSize: 17, lineHeight: "24px", fontWeight: 600, letterSpacing: 0.6, color: on ? BOLT_COLOR : "#B8C8DA" }}>{"STRUCTURED RULE"}</p>
                    {on ? ch.rule.map(([k, v], j) => (
                      <div key={k} className="bolt-anim" style={{ display: "grid", gridTemplateColumns: "190px minmax(0, 1fr)", gap: 12, alignItems: "baseline", padding: "9px 0", borderTop: j ? "1px solid #B8C8DA26" : "none", ...eotEnter(RSB_TITAN_T.row + j * RSB_TITAN_T.gap) }}>
                        <span style={{ fontSize: 19, lineHeight: "27px", color: "#D0DAE6" }}>{k}</span>
                        <span style={{ fontSize: 22, lineHeight: "29px", fontWeight: 700, color: "#FFFFFF" }}>{v}</span>
                      </div>
                    )) : <p style={{ margin: 0, fontSize: 20, lineHeight: "28px", color: "#B8C8DA" }}>{"Waiting for the next change…"}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div style={{ flexShrink: 0, display: "flex", alignItems: "center", gap: 12, minHeight: 36 }}>
          {accTitanChanges.map((ch, i) => (
            <span key={ch.payer} className="bolt-anim" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 18, lineHeight: "24px", fontWeight: 600, padding: "5px 14px", borderRadius: 999, border: `1px solid ${i < beat ? BOLT_COLOR : "#B8C8DA66"}`, color: i < beat ? "#FFFFFF" : "#D0DAE6", background: i < beat ? "rgba(45,212,191,0.14)" : "transparent", transition: "border-color 200ms ease-out, background-color 200ms ease-out" }}>{i < beat && tick}{ch.payer}</span>
          ))}
          <span style={{ flex: 1 }} />
          <span data-rsb-fictional style={{ fontFamily: MONO, fontSize: 16, lineHeight: "22px", fontWeight: 600, letterSpacing: 0.4, color: "#B8C8DA" }}>{"Fictional payers · pre-built animation"}</span>
        </div>
      </div>
    </div>
  );
}

// Film scenes. The files live in public/films. time is each file's real running time, shown on the cue card.
const rsbFilms: Partial<Record<RsbSceneId, { src: string; title: string; time: string }>> = {
  "r-film-evo": { src: "/films/evolution-of-technology.mp4", title: "Evolution of Technology", time: "1:46" },
  "r-film-bolt": { src: "/films/bolt.mp4", title: "Bolt", time: "2:22" },
};
// Cue card: shown when the film file is missing or will not load, and as the film's print page, so AV can run the film from a local file.
function RsbFilmCue({ id }: { id: RsbSceneId }) {
  const film = rsbFilms[id];
  if (!film) return null;
  return (
    <div data-rsb-film-cue style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ ...EOT_SURFACE, borderStyle: "dashed", borderColor: "#B8C8DA66", height: EOT_CANVAS_H - 40, aspectRatio: "16 / 9", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: 48 }}>
        <p style={{ margin: 0, fontFamily: MONO, fontSize: 20, lineHeight: "26px", fontWeight: 600, letterSpacing: 1.4, textTransform: "uppercase", color: BOLT_COLOR }}>{rsbEyebrow(id, "Film")}</p>
        <p style={{ margin: "18px 0 0", fontSize: 88, lineHeight: "96px", fontWeight: 700, letterSpacing: -2, color: "#FFFFFF" }}>{film.title}</p>
        <p style={{ margin: "18px 0 0", fontFamily: MONO, fontSize: 28, lineHeight: "36px", fontWeight: 600, color: "#D0DAE6" }}>{"Running time " + film.time}</p>
        <p style={{ margin: "36px 0 0", fontSize: 30, lineHeight: "38px", fontWeight: 600, color: "#B8C8DA" }}>{"Film plays here"}</p>
      </div>
    </div>
  );
}
// Plays on entering the scene, holds its last frame when it ends, and is paused and rewound on leaving.
// If the browser refuses to start it, "Press Space to play" shows. The presenter's Space and K keys find the video by data-rsb-film.
function RsbFilm({ id, still }: { id: RsbSceneId; still: boolean }) {
  const film = rsbFilms[id];
  const ref = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const [cue, setCue] = useState(false);
  const [state, setState] = useState<"idle" | "playing" | "paused" | "ended">("idle");
  const [p, setP] = useState(0);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (v.error) { setFailed(true); return; }
    let live = true;
    v.play().catch((err: unknown) => { if (live && err instanceof DOMException && err.name === "NotAllowedError") setCue(true); });
    return () => { live = false; v.pause(); try { v.currentTime = 0; } catch { /* nothing loaded to rewind */ } };
  }, []);
  if (!film) return null;
  if (still || failed) return <RsbFilmCue id={id} />;
  return (
    <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div data-rsb-film-frame={state} style={{ position: "relative", height: EOT_CANVAS_H, aspectRatio: "16 / 9", borderRadius: 12, overflow: "hidden", background: "#000000" }}>
        <video ref={ref} data-rsb-film src={film.src} preload="auto" playsInline aria-label={film.title + ", film"}
          onError={() => setFailed(true)}
          onPlay={() => { setCue(false); setState("playing"); }}
          onPause={(ev) => setState(ev.currentTarget.ended ? "ended" : "paused")}
          onEnded={() => { setState("ended"); setP(1); }}
          onTimeUpdate={(ev) => { const v = ev.currentTarget; if (v.duration > 0) setP(Math.min(1, v.currentTime / v.duration)); }}
          style={{ display: "block", width: "100%", height: "100%", objectFit: "contain" }} />
        <div aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 4, background: "rgba(255,255,255,0.14)" }}>
          <div className="bolt-anim" data-rsb-film-progress style={{ height: "100%", width: `${p * 100}%`, background: BOLT_COLOR, transition: "width 250ms linear" }} />
        </div>
        {cue && <p role="status" data-rsb-film-prompt style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", margin: 0, padding: "14px 26px", borderRadius: 12, background: "rgba(11,26,51,0.92)", border: "1px solid #B8C8DA66", fontSize: 28, lineHeight: "36px", fontWeight: 700, color: "#FFFFFF", whiteSpace: "nowrap" }}>{"Press Space to play"}</p>}
      </div>
    </div>
  );
}

function RsbScene({ id, still = false }: { id: RsbSceneId; still?: boolean }) {
  const entry = rsbRunOfShow[rsbSceneIds.indexOf(id)];
  if (id === "r-film-evo" || id === "r-film-bolt") return <RsbFilm id={id} still={still} />;
  // r-what and r-changes are the EOT scenes with their EOT titles; only the eyebrow differs
  if (id === "r-what") return (
    <div style={rsbCol}>
      <EotHeading eyebrow={rsbEyebrow(id, "What is Bolt?")} title="Bolt turns business ideas into governed software in weeks." />
      <div className="bolt-anim" style={{ ...eotEnter(80), ...rsbCol }}><EotWhat /></div>
    </div>
  );
  if (id === "r-changes") return (
    <div style={rsbCol}>
      <EotHeading eyebrow={rsbEyebrow(id, "What it changes")} title="From months in a queue to a prototype in 2–4 weeks" />
      <div className="bolt-anim" style={{ ...eotEnter(80), ...rsbCol }}><EotChanges /></div>
    </div>
  );
  if (id === "r-proof") return (
    <div style={rsbCol}>
      <RsbHeading eyebrow={rsbEyebrow(id, "Proof")} title="What is running today." />
      <RsbProof />
    </div>
  );
  if (id === "r-practice") return <RsbPractice />;
  if (id === "r-nova") return <RsbNova />;
  if (id === "r-title") return <RsbTitle />;
  if (id === "r-ship") return <RsbShip />;
  if (id === "r-next") return <RsbNext />;
  if (id === "r-outside") return <RsbOutside />;
  if (id === "r-path") return <RsbPath still={still} />;
  if (id === "r-status") return <RsbStatus />;
  if (id === "r-ask") return <RsbAsk />;
  if (id === "r-titan") return <RsbTitan still={still} />;
  if (id === "r-engage") return <RsbEngage />;
  return (
    <div style={rsbCol}>
      <EotHeading eyebrow={rsbEyebrow(id, entry.label)} title={entry.label} />
    </div>
  );
}

// The presenter is a sibling of EotPresenter, not a mode of it: the EOT deck's presenter is left exactly as it was.
// Same canvas, keys, spotlight, zoom, Esc, fullscreen and motion setting; three dot clusters; film keys on film scenes.
function RsbPresenter({ onExit, start = 0 }: { onExit: () => void; start?: number }) {
  const reduced = useEotReduced();
  const [scene, setScene] = useState(start);
  const boxRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [mouse, setMouse] = useState({ x: -999, y: -999 });
  const [origin, setOrigin] = useState("50% 50%");
  const [idle, setIdle] = useState(false);
  const [toast, setToast] = useState<{ n: number; text: string } | null>(null);
  const mouseRef = useRef<{ x: number; y: number } | null>(null);
  const liveRef = useRef({ spot: false, zoom: false });
  liveRef.current = { spot, zoom };
  const lastDismiss = useRef(0);
  const last = rsbSceneIds.length - 1;
  const point = () => {
    if (mouseRef.current) return mouseRef.current;
    const r = stageRef.current?.getBoundingClientRect();
    return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: 0, y: 0 };
  };
  const originFor = (x: number, y: number) => {
    const outer = stageRef.current, inner = zoomRef.current;
    if (!outer || !inner) return "50% 50%";
    const r = outer.getBoundingClientRect();
    return `${x - r.left + outer.scrollLeft - inner.offsetLeft}px ${y - r.top + outer.scrollTop - inner.offsetTop}px`;
  };
  const onStageMove = (ev: React.MouseEvent) => {
    mouseRef.current = { x: ev.clientX, y: ev.clientY };
    if (liveRef.current.zoom) setOrigin(originFor(ev.clientX, ev.clientY));
  };
  const onMove = (ev: React.MouseEvent) => {
    if (liveRef.current.spot && mouseRef.current) setMouse({ x: ev.clientX, y: ev.clientY });
  };
  // One dismiss path for Escape, the Esc button and a lost fullscreen: zoom first, then the deck
  const exitRef = useRef(onExit);
  exitRef.current = onExit;
  const dismiss = React.useCallback(() => {
    const now = performance.now();
    if (now - lastDismiss.current < 250) return;
    lastDismiss.current = now;
    if (liveRef.current.zoom) setZoom(false);
    else exitRef.current();
  }, []);
  useEffect(() => {
    boxRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const el = document.documentElement;
    if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
    const onFs = () => { if (!document.fullscreenElement) dismiss(); };
    document.addEventListener("fullscreenchange", onFs);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("fullscreenchange", onFs);
      if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
    };
  }, [dismiss]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const k = e.key;
      const t = e.target instanceof Element ? e.target : null;
      // A focused control keeps the keys it uses; the deck gets the rest
      if (t?.closest('input[type="range"]') && (k.startsWith("Arrow") || k === "Home" || k === "End" || k === "PageUp" || k === "PageDown")) return;
      if (t?.closest('[role="tab"]') && (k === "ArrowLeft" || k === "ArrowRight" || k === "Home" || k === "End")) return;
      if (t?.closest('button, a[href], [role="tab"]') && (k === " " || k === "Enter")) return;
      if (t?.closest("[data-eot-scroll]") && (k === "ArrowUp" || k === "ArrowDown" || k === "PageUp" || k === "PageDown" || k === "Home" || k === "End" || k === " ")) return;
      const go = (to: (v: number) => number) => { e.preventDefault(); if (!e.repeat) setScene(to); };
      // Film scenes: K plays or pauses (and replays a finished film). Space does the same until the film has ended,
      // then advances like everywhere else, so a clicker's Space never restarts a film that has just finished.
      const film = boxRef.current?.querySelector("video[data-rsb-film]") as HTMLVideoElement | null;
      const toggleFilm = (v: HTMLVideoElement) => { e.preventDefault(); if (e.repeat) return; if (v.paused || v.ended) v.play().catch(() => {}); else v.pause(); };
      if (film && (k === "k" || k === "K")) toggleFilm(film);
      else if (film && k === " " && !film.ended) toggleFilm(film);
      else if (k === "ArrowRight" || k === "PageDown" || k === " ") go((v) => Math.min(last, v + 1));
      else if (k === "ArrowLeft" || k === "PageUp") go((v) => Math.max(0, v - 1));
      else if (k === "Home") go(() => 0);
      else if (k === "End") go(() => last);
      else if (k === "l" || k === "L") { if (!e.repeat) { setMouse(point()); setSpot(true); } }
      else if (k === "z" || k === "Z") { if (!e.repeat) { const pt = point(); setOrigin(originFor(pt.x, pt.y)); setZoom((z) => !z); } }
      else if (k === "m" || k === "M") { if (!e.repeat) { const next: EotMotion = getEotMotion() === "on" ? "off" : "on"; setEotMotion(next); setToast((t) => ({ n: (t?.n ?? 0) + 1, text: next === "on" ? "Animations on" : "Animations off" })); } }
      else if (k === "Escape") { e.preventDefault(); if (!e.repeat) dismiss(); }
    };
    const onUp = (e: KeyboardEvent) => { if (e.key === "l" || e.key === "L") setSpot(false); };
    const onBlurWin = () => setSpot(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onUp);
    window.addEventListener("blur", onBlurWin);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("keyup", onUp); window.removeEventListener("blur", onBlurWin); };
  }, [last, dismiss]);
  useEffect(() => { setZoom(false); }, [scene]);
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 1500);
    return () => window.clearTimeout(id);
  }, [toast]);
  useEffect(() => {
    let id = 0;
    const wake = () => { setIdle(false); window.clearTimeout(id); id = window.setTimeout(() => setIdle(true), 2000); };
    wake();
    window.addEventListener("mousemove", wake);
    window.addEventListener("keydown", wake);
    window.addEventListener("pointerdown", wake);
    return () => { window.clearTimeout(id); window.removeEventListener("mousemove", wake); window.removeEventListener("keydown", wake); window.removeEventListener("pointerdown", wake); };
  }, []);
  const shell: React.CSSProperties = { background: "radial-gradient(ellipse at 70% 20%, #12305A 0%, #0B1A33 55%, #071021 100%)", color: "#E2EAF2", display: "flex", flexDirection: "column", fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif" };
  const id = rsbSceneIds[scene];
  const isFilm = id === "r-film-evo" || id === "r-film-bolt";
  return (
    <div ref={boxRef} onMouseMove={onMove} role="dialog" aria-modal="true" aria-label={RSB_NAME + " presentation"} tabIndex={-1} data-rsb-presenter data-eot-motion={reduced ? "off" : "on"} style={{ position: "fixed", inset: 0, zIndex: 1000, ...shell, outline: "none" }}>
      <style>{EOT_CSS}</style>
      <style>{RSB_CSS}</style>
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", backgroundImage: "radial-gradient(rgba(184,200,218,0.14) 1px, transparent 1.2px)", backgroundSize: "26px 26px", WebkitMaskImage: "radial-gradient(ellipse at 75% 25%, black 0%, transparent 70%)", maskImage: "radial-gradient(ellipse at 75% 25%, black 0%, transparent 70%)" }} />
      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 32px" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 10, fontSize: 16, fontWeight: 600, color: "#B8C8DA" }}><BoltGlyphIcon kind="bolt" size={20} />{RSB_NAME}</span>
        <BoltButton onClick={() => dismiss()} aria-label={zoom ? "Leave zoom" : "Exit presentation"} style={{ background: "transparent", padding: "8px 12px" }}><span style={{ fontSize: 16, fontWeight: 500, color: "#B8C8DA" }}>Esc</span><BoltIcon kind="close" /></BoltButton>
      </div>
      <div ref={stageRef} data-eot-stage data-eot-zoom={zoom ? "on" : "off"} onMouseMove={onStageMove} style={{ position: "relative", flex: 1, minHeight: 0, overflow: "hidden" }}>
        <div ref={zoomRef} data-eot-zoomlayer style={{ position: "absolute", inset: 0, transform: zoom ? "scale(1.8)" : "none", transformOrigin: origin, transition: reduced ? "none" : "transform 0.35s cubic-bezier(.2,.7,.2,1)" }}>
          <EotFitCanvas key={id}><RsbScene id={id} /></EotFitCanvas>
        </div>
      </div>
      <div aria-hidden="true" data-eot-spot={spot ? "on" : "off"} style={{ position: "fixed", inset: 0, zIndex: 1001, pointerEvents: "none", opacity: spot ? 1 : 0, transition: reduced ? "none" : "opacity 0.2s ease", background: `radial-gradient(circle at ${mouse.x}px ${mouse.y}px, transparent 0, transparent 130px, rgba(2,6,16,0.86) 190px)` }} />
      <div role="status" aria-live="polite" data-eot-toast style={{ position: "fixed", left: 0, right: 0, bottom: 84, zIndex: 1002, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
        {toast && <span style={{ padding: "10px 18px", borderRadius: 10, background: "#0F2A52", border: "1px solid #B8C8DA66", color: "#FFFFFF", fontSize: 18, lineHeight: "24px", fontWeight: 600, boxShadow: "0 8px 24px rgba(0,0,0,0.35)" }}>{toast.text}</span>}
      </div>
      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "4px 32px 12px", gap: 16 }}>
        <BoltButton onClick={() => setScene((v) => Math.max(0, v - 1))} disabled={scene === 0} aria-label="Previous scene" style={{ background: "transparent", opacity: scene === 0 ? 0.35 : 1, padding: "8px 12px" }}><span style={{ display: "inline-flex", transform: "rotate(180deg)" }}><BoltIcon kind="arrow" /></span></BoltButton>
        <div style={{ display: "flex", alignItems: "center", minWidth: 0 }}>
          {rsbRunOfShow.map((s, j) => (
            // Three clusters: a 16px gap opens before the first scene of the second and third acts
            <button key={s.id} type="button" data-rsb-dot data-rsb-act={s.act} aria-label={`Go to scene ${j + 1}: ${s.label}`} aria-current={j === scene ? "step" : undefined} onClick={() => setScene(j)} style={{ width: j === scene ? 40 : 22, height: 44, flexShrink: 0, marginLeft: j > 0 && rsbRunOfShow[j - 1].act !== s.act ? 16 : 0, display: "inline-flex", alignItems: "center", justifyContent: "center", border: "none", padding: 0, background: "transparent", cursor: "pointer" }}>
              <span style={{ display: "block", width: j === scene ? 30 : 10, height: 10, borderRadius: 5, background: j === scene ? BOLT_COLOR : "rgba(184,200,218,0.35)", transition: reduced ? "none" : "width 0.3s ease, background 0.3s ease" }} />
            </button>
          ))}
          <span style={{ marginLeft: 12, fontSize: 16, color: "#B8C8DA", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{`${scene + 1} / ${rsbSceneIds.length}`}</span>
          <span data-eot-hintline={idle ? "idle" : "awake"} style={{ marginLeft: 8, fontSize: 16, color: "#B8C8DA", opacity: idle ? 0 : 1, whiteSpace: "nowrap", transition: reduced ? "none" : "opacity 300ms ease-out" }}>{isFilm ? "· → next · Space or K play or pause · M animations" : "· ← → navigate · hold L spotlight · Z zoom · M animations"}</span>
        </div>
        <BoltButton onClick={() => setScene((v) => Math.min(last, v + 1))} disabled={scene === last} aria-label="Next scene" style={{ background: "transparent", opacity: scene === last ? 0.35 : 1, padding: "8px 12px" }}><BoltIcon kind="arrow" /></BoltButton>
      </div>
    </div>
  );
}

// Print view (?print=rsb): one 1920x1080 page per scene in its end state, at the deck's 1080p scale. Film scenes print their cue card.
function RsbPrint() {
  const month = new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" });
  const s = (1920 - 2 * EOT_SIDE_CLEAR) / EOT_CANVAS_W;
  const top = Math.round((1080 - EOT_CANVAS_H * s) / 2) + 12;
  const shell: React.CSSProperties = { background: "radial-gradient(ellipse at 70% 20%, #12305A 0%, #0B1A33 55%, #071021 100%)", color: "#E2EAF2", fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif" };
  const n = rsbRunOfShow.length;
  return (
    <div className="bolt-print">
      <style>{BOLT_PRINT_CSS}</style>
      <style>{EOT_CSS}</style>
      <style>{RSB_CSS}</style>
      <div className="bolt-print-toolbar">
        <BoltButton onClick={() => window.print()} style={{ background: BOLT_COLOR, color: "#0B1A33", borderColor: BOLT_COLOR }}><span>Print / Save as PDF</span></BoltButton>
        <span>In Chrome: Destination → Save as PDF. Margins and headers are set automatically.</span>
      </div>
      {rsbRunOfShow.map((pg, i) => (
        <section key={pg.id} className="bolt-print-page" data-rsb-print-page={pg.id} aria-label={`Page ${i + 1} of ${n}: ${pg.label}`} style={shell}>
          <div aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", backgroundImage: "radial-gradient(rgba(184,200,218,0.14) 1px, transparent 1.2px)", backgroundSize: "26px 26px", WebkitMaskImage: "radial-gradient(ellipse at 75% 25%, black 0%, transparent 70%)", maskImage: "radial-gradient(ellipse at 75% 25%, black 0%, transparent 70%)" }} />
          <span style={{ position: "absolute", left: 32, top: 32, display: "inline-flex", alignItems: "center", gap: 10, fontSize: 16, fontWeight: 600, color: "#B8C8DA" }}><BoltGlyphIcon kind="bolt" size={20} />{RSB_NAME}</span>
          <div data-eot-canvas style={{ position: "absolute", left: EOT_SIDE_CLEAR, top, width: EOT_CANVAS_W, boxSizing: "border-box", padding: "0 48px", transform: `scale(${s})`, transformOrigin: "0 0" }}>
            <div data-eot-content style={{ height: EOT_CANVAS_H, display: "flex", flexDirection: "column" }}><RsbScene id={pg.id} still /></div>
          </div>
          <div className="bolt-print-footer">{`McKesson Internal · ${RSB_NAME} · ${month} · ${i + 1} / ${n}`}</div>
        </section>
      ))}
    </div>
  );
}

function RsbPage({ onNavigate }: { onNavigate: Navigate }) {
  const [presenting, setPresenting] = useState<number | null>(null);
  const motion = useEotMotion();
  const [motionFocus, setMotionFocus] = useState(false);
  const sections = [{ id: "rsb-run", label: "Run of show" }, { id: "rsb-keys", label: "Controls" }];
  return (
    <SolPage id="rsb-page">
      {presenting !== null && <RsbPresenter start={presenting} onExit={() => setPresenting(null)} />}
      <SolHero eyebrow={"Decks · Technology update · Jan 20"} name={RSB_NAME} color={BOLT_COLOR}
        line1="Software used to take years. Now it takes weeks, and it can be safe."
        line2="Three acts for senior leaders: why now, how Bolt keeps building safe, and what is running today."
        tiles={[{ head: "16 scenes", label: RSB_PLANNED + " planned", sub: "" }, { head: "2 films", label: "Play inside the deck", sub: "" }, { head: "Keyboard", label: "Clicker-friendly", sub: "" }]}
        sections={sections} />
      <div style={{ marginTop: 20, display: "flex", flexWrap: "wrap", alignItems: "center", rowGap: 14 }}>
        <BoltButton onClick={() => setPresenting(0)} style={{ background: BOLT_COLOR, color: "#0B1A33", borderColor: BOLT_COLOR, fontSize: 18, padding: "12px 22px" }}><span>{"Start presenting"}</span><BoltIcon kind="arrow" /></BoltButton>
        <BoltButton className="bolt-pdf-link" data-rsb-pdf onClick={() => window.open(`${window.location.pathname}?print=${RSB_PRINT_PARAM}`, "_blank", "noopener")} style={{ background: "transparent", fontSize: 18, padding: "12px 22px", marginLeft: 12 }}><span>{"Download PDF"}</span><BoltIcon kind="down" /></BoltButton>
        <div data-eot-motion-toggle style={{ marginLeft: 24 }}>
          <label style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 10, cursor: "pointer", fontSize: 16, lineHeight: "22px", fontWeight: 600, color: "#FFFFFF" }}>
            <input type="checkbox" role="switch" checked={motion === "on"} onChange={(ev) => setEotMotion(ev.target.checked ? "on" : "off")} onFocus={(ev) => setMotionFocus(ev.currentTarget.matches(":focus-visible"))} onBlur={() => setMotionFocus(false)} aria-describedby="rsb-motion-help" style={srOnly} />
            <span aria-hidden="true" style={{ position: "relative", flexShrink: 0, width: 40, height: 22, borderRadius: 11, background: motion === "on" ? BOLT_COLOR : "rgba(184,200,218,0.35)", outline: motionFocus ? "2px solid #FFFFFF" : "none", outlineOffset: 2 }}>
              <span style={{ position: "absolute", top: 3, left: motion === "on" ? 21 : 3, width: 16, height: 16, borderRadius: "50%", background: motion === "on" ? "#0B1A33" : "#FFFFFF" }} />
            </span>
            <span>Play animations</span>
          </label>
          <p id="rsb-motion-help" style={{ margin: "2px 0 0", fontSize: 14, lineHeight: "20px", color: "#B8C8DA" }}>Turn off to show each scene in its finished state.</p>
        </div>
      </div>
      <SolSection id="rsb-run" num="01" label="Run of show" title="Sixteen scenes, three acts" sub={"Select a scene to start presenting from there. Planned time " + RSB_PLANNED + "."} icon="list" color={BOLT_COLOR}>
        {rsbActs.map((act) => (
          <div key={act} data-rsb-act-group={act} style={{ marginBottom: 18 }}>
            <p style={{ margin: "0 0 10px", fontFamily: MONO, fontSize: 13, fontWeight: 700, letterSpacing: 1.2, textTransform: "uppercase", color: BOLT_COLOR }}>{act}</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: 10 }}>
              {rsbRunOfShow.map((s, i) => s.act !== act ? null : (
                <button key={s.id} type="button" onClick={() => setPresenting(i)} style={{ fontFamily: "inherit", textAlign: "left", cursor: "pointer", borderRadius: 12, padding: "14px 16px", border: `1px solid ${BOLT_COLOR}55`, background: "rgba(16,34,66,0.6)", color: "#FFFFFF" }}>
                  <span style={{ display: "flex", justifyContent: "space-between", gap: 12, fontFamily: MONO, fontSize: 13 }}><span style={{ color: BOLT_COLOR }}>{String(i + 1).padStart(2, "0")}</span><span style={{ color: "#B8C8DA" }}>{s.minutes}</span></span>
                  <span style={{ display: "block", fontSize: 17, fontWeight: 700, marginTop: 4 }}>{s.label}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </SolSection>
      <SolSection id="rsb-keys" num="02" label="Controls" title="Driving the deck" icon="sliders" color={BOLT_COLOR}>
        <PresenterKeysGrid extra={[["M", "Animations on or off"], ["Space or K", "Play or pause, on a film scene"]]} />
      </SolSection>
    </SolPage>
  );
}

// ============================================================
// MAIN APP — TAB NAVIGATION
// ============================================================

const navGroups = [
  { label: "Bolt PaaS", items: [
    { id: "bolt", label: "Bolt Build", desc: "Build fast with AI" },
    { id: "dataplatform", label: "Bolt Data", desc: "Governed data foundation" },
    { id: "paas", label: "Presentation", desc: "Build + Data, one deck" },
  ]},
  { label: "Solutions", items: [
    { id: "solutions", label: "Overview" },
    { id: "titan", label: "Titan" },
    { id: "novaxray", label: "Nova + X-Ray" },
    { id: "meridian", label: "Meridian" },
    { id: "skynet", label: PRACTICE_NAME },
    { id: "savingsiq", label: "SavingsIQ" },
    { id: "retentioniq", label: "RetentionIQ" },
  ]},
  { label: "Roadmap", items: [
    { id: "roadmap", label: "MPTS Roadmap", desc: "Portfolio and paths to Bolt" },
    { id: "value", label: "Value", desc: "What the portfolio delivers" },
  ]},
  { label: "AI Literacy", items: [
    { id: "timeline", label: "AI Evolution", desc: "Four years of AI, era by era" },
    { id: "framework", label: "Knowledge Levels", desc: "Five-level AI skills framework" },
  ]},
  { label: "Decks", items: [
    { id: "rsb", label: "Ready, Set, Bolt", desc: "Technology update · Jan 20" },
    { id: "eot", label: "EOT \u00B7 AIM 28", desc: "Bolt update \u00B7 Jan 5" },
    { id: "acc", label: "Accelerate 2026", desc: "Presenter deck \u00B7 Nov 18" },
  ]},
];

const APP_CSS = `@keyframes fadeIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } } * { box-sizing: border-box; } @media (max-width: 760px) { .app-nav { padding: 0 6px !important; } .app-nav-by { display: none !important; } .app-nav-btn { padding: 8px 5px !important; gap: 4px !important; } .app-nav-btn > span { font-size: 13.5px !important; } .app-nav-btn > svg { display: none; } .app-nav-groups { gap: 0 !important; } .app-nav-groups > div:nth-child(n+3) .app-nav-menu { left: auto !important; right: 0; } .app-nav-menu { min-width: 190px !important; max-width: calc(100vw - 12px); } .app-nav-menu span { white-space: normal !important; } }`;

export default function App() {
  const [activePage, setActivePage] = useState("bolt");
  useEffect(() => { if (typeof window === "undefined") return; if (window.location.hash.startsWith("#acc")) setActivePage("acc"); else if (window.location.hash.startsWith("#eot")) setActivePage("eot"); else if (window.location.hash.startsWith("#rsb")) setActivePage("rsb"); }, []);
  const navigate: Navigate = (id) => { setActivePage(id); setOpenMenu(null); if (typeof window !== "undefined") window.scrollTo(0, 0); };
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [printView, setPrintView] = useState<"bolt-paas" | "eot" | "rsb" | null>(null);
  useEffect(() => { setPrintView(printDeck()); }, []);
  useEffect(() => {
    if (!printView) return;
    // Next's metadata title can be re-applied after mount; keep the print title (it names the saved PDF).
    const TITLE = printView === "eot" ? "Bolt PaaS — EOT AIM 28" : printView === "rsb" ? RSB_NAME : "Bolt PaaS — Build + Data";
    const keepTitle = () => { if (document.title !== TITLE) document.title = TITLE; };
    keepTitle();
    const titleWatch = new MutationObserver(keepTitle);
    titleWatch.observe(document.head, { subtree: true, childList: true, characterData: true });
    let cancelled = false;
    // Open the print dialog once fonts are in and the final states have settled (≤ 3 s).
    document.fonts.ready.then(() => window.setTimeout(() => { if (!cancelled) { keepTitle(); window.print(); } }, 1500));
    return () => { cancelled = true; titleWatch.disconnect(); };
  }, [printView]);

  if (printView) {
    return (
      <div style={{ background: "#071021", fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif" }}>
        <link href={FONT_LINK} rel="stylesheet" />
        <style>{APP_CSS}</style>
        <style>{BOLT_CSS}</style>
        {printView === "eot" ? <EotPrint /> : printView === "rsb" ? <RsbPrint /> : <BoltPresenter deck="full" print onExit={() => undefined} onNavigate={navigate} />}
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#0B1A33", fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif" }}>
      <link href={FONT_LINK} rel="stylesheet" />
      <style>{APP_CSS}</style>
      <nav style={{ position: "sticky", top: 0, zIndex: 100, background: "rgba(7,16,33,0.95)", backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)", borderBottom: "1px solid rgba(148,163,184,0.08)" }}>
        <div className="app-nav" style={{ maxWidth: 1100, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 56 }}>
          <div className="app-nav-groups" style={{ display: "flex", gap: 2, alignItems: "center" }}>
            {navGroups.map((group) => {
              const isGroupActive = group.items.some(i => i.id === activePage);
              const isOpen = openMenu === group.label;
              return (
                <div key={group.label} style={{ position: "relative", paddingBottom: isOpen ? 4 : 0 }}
                  onMouseEnter={() => setOpenMenu(group.label)}
                  onMouseLeave={() => setOpenMenu(null)}>
                  <button className="app-nav-btn" aria-expanded={isOpen} onClick={() => setOpenMenu(group.label)} style={{
                    background: isGroupActive ? "rgba(59,130,246,0.12)" : "transparent",
                    border: isGroupActive ? "1px solid rgba(59,130,246,0.25)" : "1px solid transparent",
                    borderRadius: 8, padding: "8px 18px", cursor: "pointer", outline: "none",
                    display: "flex", alignItems: "center", gap: 8, transition: "all 0.2s ease",
                  }}>
                    <span style={{ fontSize: 15, fontWeight: isGroupActive ? 600 : 500, color: isGroupActive ? "#F0F4F8" : "#D0DAE6", whiteSpace: "nowrap", transition: "color 0.2s ease" }}>{group.label}</span>
                    <svg width="10" height="10" viewBox="0 0 10 10" style={{ transition: "transform 0.2s ease", transform: isOpen ? "rotate(180deg)" : "rotate(0deg)" }}>
                      <path d="M1.5 3.5 L5 7 L8.5 3.5" fill="none" stroke="#B8C8DA" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  {isOpen && (
                    <div className="app-nav-menu" style={{
                      position: "absolute", top: "100%", left: 0,
                      background: "rgba(7,16,33,0.98)", border: "1px solid rgba(148,163,184,0.12)",
                      borderRadius: 10, padding: "6px", minWidth: 200, boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
                      animation: "fadeIn 0.15s ease",
                    }}>
                      {group.items.map((item) => {
                        const isActive = activePage === item.id;
                        return (
                          <button key={item.id} onClick={() => navigate(item.id)} style={{
                            display: "block", width: "100%", textAlign: "left",
                            background: isActive ? "rgba(59,130,246,0.12)" : "transparent",
                            border: "none", borderRadius: 6, padding: "10px 14px",
                            cursor: "pointer", outline: "none", transition: "background 0.15s ease",
                          }}
                            onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.background = "rgba(148,163,184,0.08)"; }}
                            onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.background = "transparent"; }}>
                            <span style={{ fontSize: 14, fontWeight: isActive ? 600 : 400, color: isActive ? "#3B82F6" : "#E2EAF2", whiteSpace: "nowrap" }}>{item.label}</span>
                            {"desc" in item && item.desc && <span style={{ display: "block", fontSize: 12.5, color: "#94A8C0", marginTop: 2, whiteSpace: "nowrap" }}>{item.desc}</span>}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <span className="app-nav-by" style={{ fontSize: 14, color: "#B8C8DA", fontFamily: "'JetBrains Mono', monospace", letterSpacing: 0.3, whiteSpace: "nowrap" }}>{"Dan Lodder \u00B7 October 2026"}</span>
        </div>
      </nav>
      <div key={activePage} style={{ animation: "fadeIn 0.3s ease" }}>
        {activePage === "solutions" && <SolutionsOverviewPage onNavigate={navigate} />}
        {activePage === "titan" && <TitanPage onNavigate={navigate} />}
        {activePage === "savingsiq" && <SavingsIQPage onNavigate={navigate} />}
        {activePage === "novaxray" && <NovaXrayPage onNavigate={navigate} />}
        {activePage === "meridian" && <MeridianPage onNavigate={navigate} />}
        {activePage === "skynet" && <SkynetPage onNavigate={navigate} />}
        {activePage === "retentioniq" && <RetentionIQPage onNavigate={navigate} />}
        {activePage === "bolt" && <BoltPaaSPage onNavigate={navigate} />}
        {activePage === "dataplatform" && <DataPlatformPage onNavigate={navigate} />}
        {activePage === "paas" && <PaasPresentationPage onNavigate={navigate} />}
        {activePage === "roadmap" && <MptsRoadmapPage onNavigate={navigate} />}
        {activePage === "value" && <ValuePage onNavigate={navigate} />}
        {activePage === "timeline" && <TimelinePage onNavigate={navigate} />}
        {activePage === "framework" && <FrameworkPage onNavigate={navigate} />}
        {activePage === "rsb" && <RsbPage onNavigate={navigate} />}
        {activePage === "eot" && <EotPage onNavigate={navigate} />}
        {activePage === "acc" && <AccPage onNavigate={navigate} />}
      </div>
    </div>
  );
}
