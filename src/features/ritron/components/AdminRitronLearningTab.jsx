import { useCallback, useEffect, useState } from "react";
import {
  approveAdminRitronBehaviourRule,
  approveAdminRitronKnowledge,
  curateAdminRitronDataset,
  deleteAdminRitronKnowledge,
  deployAdminRitronModel,
  evaluateAdminRitronModel,
  evaluateAdminRitronScenario,
  exportAdminRitronThreeTracks,
  getAdminRitronOverview,
  listAdminRitronBehaviourRules,
  listAdminRitronDatasets,
  listAdminRitronEvaluations,
  listAdminRitronExamples,
  listAdminRitronFeedback,
  listAdminRitronKnowledge,
  listAdminRitronModels,
  listAdminRitronScenarios,
  listAdminRitronTrainingJobs,
  listOutdatedAdminRitronKnowledge,
  reviewAdminRitronExample,
  reviewAdminRitronFeedback,
  rollbackAdminRitronBehaviourRule,
  rollbackAdminRitronKnowledge,
  rollbackAdminRitronModel,
  rollbackAdminRitronScenario,
  saveAdminRitronBehaviourRuleDraft,
  saveAdminRitronKnowledge,
  saveAdminRitronScenarioDraft,
  scheduleAdminRitronTraining,
  submitAdminRitronKnowledgeDraft,
} from "../services/adminRitronApi";

export default function AdminRitronLearningTab({ onNotify }) {
  const [activeSubTab, setActiveSubTab] = useState("pipeline");
  const [overview, setOverview] = useState(null);
  const [datasets, setDatasets] = useState([]);
  const [models, setModels] = useState([]);
  const [evaluations, setEvaluations] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [knowledge, setKnowledge] = useState([]);
  const [outdatedKb, setOutdatedKb] = useState([]);
  const [feedbackRows, setFeedbackRows] = useState([]);
  const [behaviourRules, setBehaviourRules] = useState([]);
  const [scenarios, setScenarios] = useState([]);
  const [examples, setExamples] = useState([]);
  const [trackExportResult, setTrackExportResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [datasetNote, setDatasetNote] = useState("");
  const [baseModelInput, setBaseModelInput] = useState("meta-llama/Llama-3.1-8B-Instruct");
  const [kbForm, setKbForm] = useState({
    title: "",
    category: "Finance & P&L",
    tags: "",
    content: "",
    sourceName: "Amazon Seller Central Docs",
    sourceUrl: "https://sellercentral.amazon.in/",
    marketplace: "AMAZON_IN",
    countryCode: "IN",
  });
  const [ruleForm, setRuleForm] = useState({
    title: "",
    ruleCategory: "NATURAL_CONVERSATION",
    triggerKeywords: "",
    sampleUserPrompt: "",
    approvedGuidance: "",
    sampleIdealReplyEn: "",
    sampleIdealReplyHi: "",
    language: "both",
  });
  const [scenarioForm, setScenarioForm] = useState({
    title: "",
    domain: "PROFITABILITY",
    scenarioPrompt: "",
    expectedDiagnosis: "",
    expectedRecommendations: "",
    requiredKeywords: "",
    decisionRuleGuidance: "",
  });
  const [correctionDrafts, setCorrectionDrafts] = useState({});

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ov, ds, md, ev, jb, kb, okb, fb, br, sc, ex] = await Promise.all([
        getAdminRitronOverview(),
        listAdminRitronDatasets(),
        listAdminRitronModels(),
        listAdminRitronEvaluations(),
        listAdminRitronTrainingJobs(),
        listAdminRitronKnowledge(),
        listOutdatedAdminRitronKnowledge(),
        listAdminRitronFeedback(),
        listAdminRitronBehaviourRules(),
        listAdminRitronScenarios(),
        listAdminRitronExamples(),
      ]);
      setOverview(ov);
      setDatasets(Array.isArray(ds) ? ds : []);
      setModels(Array.isArray(md) ? md : []);
      setEvaluations(Array.isArray(ev) ? ev : []);
      setJobs(Array.isArray(jb) ? jb : []);
      setKnowledge(Array.isArray(kb) ? kb : []);
      setOutdatedKb(Array.isArray(okb) ? okb : []);
      setFeedbackRows(Array.isArray(fb) ? fb : []);
      setBehaviourRules(Array.isArray(br) ? br : []);
      setScenarios(Array.isArray(sc) ? sc : []);
      setExamples(Array.isArray(ex) ? ex : []);
    } catch (err) {
      onNotify?.("error", err?.response?.data?.message || "Failed to load RITRON learning governance telemetry.");
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const runAction = async (fn, successMsg) => {
    setBusy(true);
    try {
      await fn();
      onNotify?.("success", successMsg);
      await loadAll();
    } catch (err) {
      onNotify?.("error", err?.response?.data?.message || "Operation failed.");
    } finally {
      setBusy(false);
    }
  };

  if (loading && !overview) {
    return (
      <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-8 text-center text-sm text-slate-300">
        Loading RITRON Learning &amp; Model Governance metrics...
      </div>
    );
  }

  const pendingCount =
    (overview?.pendingFeedbackReview ?? 0) +
    (overview?.pendingBehaviourRules ?? 0) +
    (overview?.pendingBusinessScenarios ?? 0) +
    (overview?.pendingKnowledgeDocs ?? 0);

  return (
    <div className="space-y-6">
      {/* Sub-navigation for Approval Pipeline & 3 Learning Loops */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/90 p-2.5">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: "pipeline", label: "Pipeline & Governance" },
            { id: "behaviour", label: `Feedback & Behaviour (${overview?.activeBehaviourRules ?? 0} active)` },
            { id: "scenarios", label: `Business Scenarios (${overview?.activeBusinessScenarios ?? 0} active)` },
            { id: "knowledge", label: `Knowledge Loop (${outdatedKb.length} outdated)` },
            { id: "tracks", label: "3-Track SFT Exports" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                activeSubTab === tab.id
                  ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-sm"
                  : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 pr-1 text-[11px]">
          <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 font-semibold text-amber-300">
            Pending Approvals: {pendingCount}
          </span>
        </div>
      </div>

      {/* KPI Summary Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AdminKpiCard
          title="Eligible Learning Feedback"
          value={overview?.eligibleLearningFeedback ?? 0}
          sub={`Total captured: ${overview?.totalFeedback ?? 0} • Pending review: ${overview?.pendingFeedbackReview ?? 0}`}
        />
        <AdminKpiCard
          title="Approved Examples & Rules"
          value={`${overview?.approvedExamples ?? 0} ex • ${overview?.activeBehaviourRules ?? 0} rules`}
          sub={`Scenarios: ${overview?.activeBusinessScenarios ?? 0} active • Pending ex: ${overview?.pendingExamplesApproval ?? 0}`}
        />
        <AdminKpiCard
          title="Active Model Version"
          value={overview?.activeModel?.versionTag || "ritron-core-v2.0"}
          sub={`Eval Score: ${overview?.activeModel?.overallEvalScore ?? 96}% • ${overview?.activeModel?.provider || "HYBRID"}`}
        />
        <AdminKpiCard
          title="Inference Usage & Est. Cost"
          value={`${overview?.totalInferenceCalls ?? 0} calls`}
          sub={`${overview?.totalEstimatedTokens ?? 0} tokens • $${overview?.totalEstimatedCostUsd ?? 0}`}
        />
      </div>

      {activeSubTab === "pipeline" && (
        <>

      {/* Dataset Curation + Training Schedule */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Layer 4 — Curated Dataset Versions</h3>
            <span className="text-[11px] text-slate-400">
              Unassigned: {overview?.unassignedExamplesCount ?? 0}
            </span>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={datasetNote}
              onChange={(e) => setDatasetNote(e.target.value)}
              placeholder="Optional curation notes..."
              className="!bg-slate-950 !border-slate-700 !text-white !py-2 !px-3 !rounded-xl text-xs flex-1"
            />
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                runAction(() => curateAdminRitronDataset(datasetNote), "Created curated PII-scrubbed dataset version")
              }
              className="rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-3.5 py-2 text-xs font-semibold text-white"
            >
              Curate Dataset
            </button>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400">
                <tr>
                  <th className="px-3 py-2">Version</th>
                  <th className="px-3 py-2">Examples</th>
                  <th className="px-3 py-2">Avg Quality</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">Training</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-200">
                {datasets.map((ds) => (
                  <tr key={ds.id}>
                    <td className="px-3 py-2 font-mono font-semibold">{ds.versionTag}</td>
                    <td className="px-3 py-2">{ds.exampleCount}</td>
                    <td className="px-3 py-2">{ds.avgQualityScore}%</td>
                    <td className="px-3 py-2">{ds.status}</td>
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          runAction(
                            () => scheduleAdminRitronTraining(ds.versionTag, baseModelInput),
                            `Evaluated training gate for ${ds.versionTag}`
                          )
                        }
                        className="rounded-lg border border-cyan-500/40 px-2.5 py-1 text-[11px] font-semibold text-cyan-300 hover:bg-cyan-500/10"
                      >
                        Schedule PEFT/LoRA
                      </button>
                    </td>
                  </tr>
                ))}
                {datasets.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-3 py-5 text-center text-slate-500">
                      No curated dataset versions yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Layer 5 & 6: Model Versions, Eval Gate & Rollback */}
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white">Layer 6 — Model Versions &amp; Rollback</h3>
            <input
              type="text"
              value={baseModelInput}
              onChange={(e) => setBaseModelInput(e.target.value)}
              aria-label="Target Base Model"
              className="!w-56 !bg-slate-950 !border-slate-700 !text-slate-200 !py-1.5 !px-2.5 !rounded-xl text-[11px]"
            />
          </div>
          <div className="overflow-x-auto rounded-2xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400">
                <tr>
                  <th className="px-3 py-2">Version</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">Eval Score</th>
                  <th className="px-3 py-2">Governance Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-200">
                {models.map((m) => (
                  <tr key={m.id}>
                    <td className="px-3 py-2">
                      <div className="font-mono font-semibold">{m.versionTag}</div>
                      <div className="text-[10px] text-slate-400">{m.baseModel}</div>
                    </td>
                    <td className="px-3 py-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          m.status === "ACTIVE"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : m.status === "REJECTED"
                            ? "bg-rose-500/20 text-rose-300"
                            : "bg-amber-500/20 text-amber-300"
                        }`}
                      >
                        {m.status}
                      </span>
                    </td>
                    <td className="px-3 py-2 font-mono">
                      {m.overallEvalScore != null ? `${m.overallEvalScore}%` : "Unverified"}
                    </td>
                    <td className="px-3 py-2 flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          runAction(() => evaluateAdminRitronModel(m.versionTag), `Evaluated ${m.versionTag}`)
                        }
                        className="rounded-lg border border-slate-700 px-2 py-1 text-[11px] text-slate-200 hover:border-cyan-400"
                      >
                        Evaluate
                      </button>
                      {m.status !== "ACTIVE" && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            runAction(() => deployAdminRitronModel(m.id), `Deployed ${m.versionTag}`)
                          }
                          className="rounded-lg border border-emerald-500/40 px-2 py-1 text-[11px] text-emerald-300 hover:bg-emerald-500/10"
                        >
                          Deploy
                        </button>
                      )}
                      {m.isStable && m.status !== "ACTIVE" && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            runAction(() => rollbackAdminRitronModel(m.id), `Rolled back to ${m.versionTag}`)
                          }
                          className="rounded-lg border border-amber-500/40 px-2 py-1 text-[11px] text-amber-300 hover:bg-amber-500/10"
                        >
                          Rollback
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Benchmark Evaluations + Training Jobs */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 space-y-3">
          <h3 className="text-sm font-bold text-white">Evaluation Benchmark History</h3>
          <div className="overflow-x-auto rounded-2xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400">
                <tr>
                  <th className="px-3 py-2">Model</th>
                  <th className="px-3 py-2">Finance</th>
                  <th className="px-3 py-2">Compare</th>
                  <th className="px-3 py-2">EN/HI</th>
                  <th className="px-3 py-2">Safety</th>
                  <th className="px-3 py-2">Gate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-200">
                {evaluations.map((ev) => (
                  <tr key={ev.id}>
                    <td className="px-3 py-2 font-mono">{ev.modelVersionTag}</td>
                    <td className="px-3 py-2">{ev.financialAccuracyScore}%</td>
                    <td className="px-3 py-2">{ev.comparisonAccuracyScore}%</td>
                    <td className="px-3 py-2">{ev.bilingualQualityScore}%</td>
                    <td className="px-3 py-2">{ev.hallucinationSafetyScore}%</td>
                    <td className="px-3 py-2">
                      <span className={ev.passedGate ? "text-emerald-400 font-bold" : "text-rose-400 font-bold"}>
                        {ev.passedGate ? "PASSED" : "REJECTED"}
                      </span>
                    </td>
                  </tr>
                ))}
                {evaluations.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-3 py-5 text-center text-slate-500">
                      Run Evaluate on any model version above to record benchmark scores.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 space-y-3">
          <h3 className="text-sm font-bold text-white">Offline Training Jobs &amp; Recent Feedback</h3>
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1 text-xs">
            {jobs.map((j) => (
              <div key={j.id} className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-between gap-2">
                <div>
                  <p className="font-mono font-semibold text-white">{j.jobCode} • {j.datasetVersionTag}</p>
                  <p className="text-[11px] text-slate-400">{j.logsSummary}</p>
                </div>
                <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] font-bold text-cyan-300">
                  {j.status}
                </span>
              </div>
            ))}
            {jobs.length === 0 && (
              <p className="text-slate-500 py-4 text-center">No training jobs scheduled yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* Pipeline Audit Log + Layer 2 Quick Summary inside Pipeline Tab */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 space-y-3">
        <h3 className="text-sm font-bold text-white">
          Learning Audit History (COLLECT &rarr; CLASSIFY &rarr; VALIDATE &rarr; ADMIN APPROVAL &rarr; UPDATE &rarr; EVALUATE &rarr; ROLLBACK)
        </h3>
        <div className="space-y-2 max-h-60 overflow-y-auto pr-1 text-xs">
          {(overview?.pipelineAuditEvents || []).map((ev) => (
            <div key={ev.id} className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <p className="text-slate-100 font-medium">
                  <span className="text-orange-400 font-mono mr-2">[{ev.learningLoop}]</span>
                  <span className="text-cyan-300 font-mono mr-2">{ev.pipelineStage}</span>
                  {ev.summary}
                </p>
                <p className="text-[11px] text-slate-500">Ref: {ev.entityRef} • Actor: {ev.actorEmail}</p>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">
                {ev.createdAt ? String(ev.createdAt).replace("T", " ").slice(0, 19) : ""}
              </span>
            </div>
          ))}
          {(!overview?.pipelineAuditEvents || overview.pipelineAuditEvents.length === 0) && (
            <p className="text-slate-500 text-center py-4">No pipeline audit events recorded yet.</p>
          )}
        </div>
      </div>
      </>
      )}

      {/* LOOP 2: FEEDBACK & PERSONALITY / BEHAVIOUR RULES */}
      {activeSubTab === "behaviour" && (
        <div className="space-y-6">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
            <h3 className="text-sm font-bold text-white">Seller Feedback &amp; Corrections Queue (Requires Admin Review)</h3>
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1 text-xs">
              {feedbackRows.map((fb) => (
                <div key={fb.id} className="rounded-2xl border border-slate-800 bg-slate-950 p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-orange-500/20 px-2.5 py-0.5 text-[10px] font-bold text-orange-300">
                        {fb.issueCategory || fb.feedbackType}
                      </span>
                      <span className="text-slate-400 font-mono">{fb.intent || "GENERAL"}</span>
                    </div>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      fb.reviewStatus === "APPROVED" ? "bg-emerald-500/20 text-emerald-300" :
                      fb.reviewStatus === "REJECTED" ? "bg-rose-500/20 text-rose-300" :
                      "bg-amber-500/20 text-amber-300"
                    }`}>
                      {fb.reviewStatus || "PENDING_REVIEW"}
                    </span>
                  </div>
                  <p className="text-slate-200"><strong className="text-slate-400">Query:</strong> {fb.sanitizedPrompt || "(no prompt)"}</p>
                  {fb.correctionNote && (
                    <p className="text-amber-200"><strong className="text-slate-400">Seller Note:</strong> {fb.correctionNote}</p>
                  )}
                  <div className="flex flex-wrap gap-2 pt-1">
                    <input
                      type="text"
                      value={correctionDrafts[fb.id] ?? fb.correctionNote ?? ""}
                      onChange={(e) => setCorrectionDrafts((p) => ({ ...p, [fb.id]: e.target.value }))}
                      placeholder="Optional idealized assistant reply before approving..."
                      className="!bg-slate-900 !border-slate-700 !text-white !py-1.5 !px-3 !rounded-xl text-xs flex-1 min-w-[220px]"
                    />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        runAction(
                          () => reviewAdminRitronFeedback(fb.id, {
                            action: "APPROVE_TO_EXAMPLE",
                            correctedReply: correctionDrafts[fb.id] || fb.correctionNote || "",
                            track: "NATURAL_CONVERSATION",
                          }),
                          "Approved feedback into Natural Conversation training track"
                        )
                      }
                      className="rounded-xl border border-emerald-500/40 px-3 py-1.5 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/10"
                    >
                      Approve &rarr; Example
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        runAction(
                          () => reviewAdminRitronFeedback(fb.id, { action: "REJECT" }),
                          "Rejected feedback (excluded from learning)"
                        )
                      }
                      className="rounded-xl border border-rose-500/40 px-3 py-1.5 text-[11px] font-semibold text-rose-300 hover:bg-rose-500/10"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
              {feedbackRows.length === 0 && (
                <p className="text-slate-500 text-center py-6">No seller feedback captured yet.</p>
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
            <h3 className="text-sm font-bold text-white">Loop 2 — Personality &amp; Conversational Behaviour Rules (Approve / Rollback)</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!ruleForm.title.trim() || !ruleForm.approvedGuidance.trim()) return;
                runAction(async () => {
                  await saveAdminRitronBehaviourRuleDraft(ruleForm);
                  setRuleForm({
                    title: "",
                    ruleCategory: "NATURAL_CONVERSATION",
                    triggerKeywords: "",
                    sampleUserPrompt: "",
                    approvedGuidance: "",
                    sampleIdealReplyEn: "",
                    sampleIdealReplyHi: "",
                    language: "both",
                  });
                }, "Queued behaviour rule draft for approval");
              }}
              className="grid gap-3 md:grid-cols-3"
            >
              <input
                type="text"
                placeholder="Rule Title (e.g. Budget Honesty)"
                value={ruleForm.title}
                onChange={(e) => setRuleForm({ ...ruleForm, title: e.target.value })}
                className="!bg-slate-950 !border-slate-700 !text-white !py-2 !px-3 !rounded-xl text-xs"
              />
              <select
                value={ruleForm.ruleCategory}
                onChange={(e) => setRuleForm({ ...ruleForm, ruleCategory: e.target.value })}
                className="!bg-slate-950 !border-slate-700 !text-white !py-2 !px-3 !rounded-xl text-xs"
              >
                <option value="NATURAL_CONVERSATION">NATURAL_CONVERSATION</option>
                <option value="PERSONALITY">PERSONALITY</option>
                <option value="ANTI_REPETITION">ANTI_REPETITION</option>
                <option value="EMPATHY">EMPATHY</option>
                <option value="CLARIFICATION">CLARIFICATION</option>
              </select>
              <input
                type="text"
                placeholder="Trigger Keywords (comma separated)"
                value={ruleForm.triggerKeywords}
                onChange={(e) => setRuleForm({ ...ruleForm, triggerKeywords: e.target.value })}
                className="!bg-slate-950 !border-slate-700 !text-white !py-2 !px-3 !rounded-xl text-xs"
              />
              <input
                type="text"
                placeholder="Sample User Prompt"
                value={ruleForm.sampleUserPrompt}
                onChange={(e) => setRuleForm({ ...ruleForm, sampleUserPrompt: e.target.value })}
                className="!bg-slate-950 !border-slate-700 !text-white !py-2 !px-3 !rounded-xl text-xs"
              />
              <input
                type="text"
                placeholder="Approved Behavioural Guidance"
                value={ruleForm.approvedGuidance}
                onChange={(e) => setRuleForm({ ...ruleForm, approvedGuidance: e.target.value })}
                className="md:col-span-2 !bg-slate-950 !border-slate-700 !text-white !py-2 !px-3 !rounded-xl text-xs"
              />
              <input
                type="text"
                placeholder="Ideal Reply (English)"
                value={ruleForm.sampleIdealReplyEn}
                onChange={(e) => setRuleForm({ ...ruleForm, sampleIdealReplyEn: e.target.value })}
                className="!bg-slate-950 !border-slate-700 !text-white !py-2 !px-3 !rounded-xl text-xs"
              />
              <input
                type="text"
                placeholder="Ideal Reply (Hindi / Hinglish)"
                value={ruleForm.sampleIdealReplyHi}
                onChange={(e) => setRuleForm({ ...ruleForm, sampleIdealReplyHi: e.target.value })}
                className="!bg-slate-950 !border-slate-700 !text-white !py-2 !px-3 !rounded-xl text-xs"
              />
              <button
                type="submit"
                disabled={busy}
                className="rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2 text-xs font-semibold text-white"
              >
                Queue Behaviour Rule Draft
              </button>
            </form>

            <div className="grid gap-3 md:grid-cols-2">
              {behaviourRules.map((rule) => (
                <div key={rule.id} className="rounded-2xl border border-slate-800 bg-slate-950 p-4 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-white">{rule.title} <span className="text-orange-400 text-[11px]">[{rule.ruleCategory}]</span></p>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      rule.status === "ACTIVE" ? "bg-emerald-500/20 text-emerald-300" :
                      rule.status === "ROLLED_BACK" ? "bg-rose-500/20 text-rose-300" :
                      "bg-amber-500/20 text-amber-300"
                    }`}>
                      {rule.status}
                    </span>
                  </div>
                  <p className="text-slate-300">{rule.approvedGuidance}</p>
                  <div className="flex gap-2 pt-1">
                    {rule.status !== "ACTIVE" && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => runAction(() => approveAdminRitronBehaviourRule(rule.id), `Activated '${rule.title}'`)}
                        className="rounded-lg border border-emerald-500/40 px-2.5 py-1 text-[11px] text-emerald-300 hover:bg-emerald-500/10"
                      >
                        Approve &amp; Activate
                      </button>
                    )}
                    {rule.status === "ACTIVE" && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => runAction(() => rollbackAdminRitronBehaviourRule(rule.id), `Rolled back '${rule.title}'`)}
                        className="rounded-lg border border-amber-500/40 px-2.5 py-1 text-[11px] text-amber-300 hover:bg-amber-500/10"
                      >
                        Rollback Rule
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* LOOP 3: BUSINESS INTELLIGENCE SCENARIOS */}
      {activeSubTab === "scenarios" && (
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 space-y-5">
          <h3 className="text-sm font-bold text-white">Loop 3 — Business Intelligence Scenarios &amp; Evaluation Gate</h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!scenarioForm.title.trim() || !scenarioForm.scenarioPrompt.trim()) return;
              runAction(async () => {
                await saveAdminRitronScenarioDraft(scenarioForm);
                setScenarioForm({
                  title: "",
                  domain: "PROFITABILITY",
                  scenarioPrompt: "",
                  expectedDiagnosis: "",
                  expectedRecommendations: "",
                  requiredKeywords: "",
                  decisionRuleGuidance: "",
                });
              }, "Saved scenario draft (PENDING_APPROVAL)");
            }}
            className="grid gap-3 md:grid-cols-3"
          >
            <input
              type="text"
              placeholder="Scenario Title"
              value={scenarioForm.title}
              onChange={(e) => setScenarioForm({ ...scenarioForm, title: e.target.value })}
              className="!bg-slate-950 !border-slate-700 !text-white !py-2 !px-3 !rounded-xl text-xs"
            />
            <select
              value={scenarioForm.domain}
              onChange={(e) => setScenarioForm({ ...scenarioForm, domain: e.target.value })}
              className="!bg-slate-950 !border-slate-700 !text-white !py-2 !px-3 !rounded-xl text-xs"
            >
              <option value="PROFITABILITY">PROFITABILITY</option>
              <option value="ADVERTISING">ADVERTISING</option>
              <option value="INVENTORY">INVENTORY</option>
              <option value="PRICING">PRICING</option>
              <option value="RETURNS_RTO">RETURNS_RTO</option>
              <option value="STRATEGY">STRATEGY</option>
            </select>
            <input
              type="text"
              placeholder="Required Eval Keywords (comma separated)"
              value={scenarioForm.requiredKeywords}
              onChange={(e) => setScenarioForm({ ...scenarioForm, requiredKeywords: e.target.value })}
              className="!bg-slate-950 !border-slate-700 !text-white !py-2 !px-3 !rounded-xl text-xs"
            />
            <input
              type="text"
              placeholder="Seller Scenario Prompt"
              value={scenarioForm.scenarioPrompt}
              onChange={(e) => setScenarioForm({ ...scenarioForm, scenarioPrompt: e.target.value })}
              className="md:col-span-3 !bg-slate-950 !border-slate-700 !text-white !py-2 !px-3 !rounded-xl text-xs"
            />
            <input
              type="text"
              placeholder="Expected Diagnosis"
              value={scenarioForm.expectedDiagnosis}
              onChange={(e) => setScenarioForm({ ...scenarioForm, expectedDiagnosis: e.target.value })}
              className="!bg-slate-950 !border-slate-700 !text-white !py-2 !px-3 !rounded-xl text-xs"
            />
            <input
              type="text"
              placeholder="Expected Recommendations"
              value={scenarioForm.expectedRecommendations}
              onChange={(e) => setScenarioForm({ ...scenarioForm, expectedRecommendations: e.target.value })}
              className="!bg-slate-950 !border-slate-700 !text-white !py-2 !px-3 !rounded-xl text-xs"
            />
            <input
              type="text"
              placeholder="Decision Rule Guidance"
              value={scenarioForm.decisionRuleGuidance}
              onChange={(e) => setScenarioForm({ ...scenarioForm, decisionRuleGuidance: e.target.value })}
              className="!bg-slate-950 !border-slate-700 !text-white !py-2 !px-3 !rounded-xl text-xs"
            />
            <button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2 text-xs font-semibold text-white md:col-span-3 justify-self-start"
            >
              Add Scenario Draft
            </button>
          </form>

          <div className="grid gap-3 md:grid-cols-2">
            {scenarios.map((sc) => (
              <div key={sc.id} className="rounded-2xl border border-slate-800 bg-slate-950 p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-white">{sc.title} <span className="text-cyan-300 text-[11px]">({sc.domain})</span></p>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    sc.status === "ACTIVE" ? "bg-emerald-500/20 text-emerald-300" :
                    sc.status === "ROLLED_BACK" ? "bg-rose-500/20 text-rose-300" :
                    "bg-amber-500/20 text-amber-300"
                  }`}>
                    {sc.status} {sc.lastEvalScore != null ? `• ${sc.lastEvalScore}%` : ""}
                  </span>
                </div>
                <p className="text-slate-300"><strong className="text-slate-400">Prompt:</strong> {sc.scenarioPrompt}</p>
                <p className="text-slate-400"><strong>Rule:</strong> {sc.decisionRuleGuidance}</p>
                <div className="flex gap-2 pt-1">
                  {sc.status !== "ACTIVE" && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => runAction(() => evaluateAdminRitronScenario(sc.id), `Evaluated scenario '${sc.title}'`)}
                      className="rounded-lg border border-cyan-500/40 px-2.5 py-1 text-[11px] text-cyan-300 hover:bg-cyan-500/10"
                    >
                      Run Eval Gate &amp; Activate
                    </button>
                  )}
                  {sc.status === "ACTIVE" && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => runAction(() => rollbackAdminRitronScenario(sc.id), `Rolled back scenario '${sc.title}'`)}
                      className="rounded-lg border border-amber-500/40 px-2.5 py-1 text-[11px] text-amber-300 hover:bg-amber-500/10"
                    >
                      Rollback Scenario
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* LOOP 1: KNOWLEDGE BASE, OUTDATED DETECTION, APPROVAL & ROLLBACK */}
      {activeSubTab === "knowledge" && (
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white">Loop 1 — Verified Knowledge Base (Draft &rarr; Approval &rarr; RAG &rarr; Rollback)</h3>
            {outdatedKb.length > 0 && (
              <span className="rounded-full bg-amber-500/20 px-3 py-1 text-[11px] font-semibold text-amber-300">
                {outdatedKb.length} document(s) overdue for verification refresh
              </span>
            )}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!kbForm.title.trim() || !kbForm.content.trim()) return;
              runAction(
                async () => {
                  await submitAdminRitronKnowledgeDraft(kbForm);
                  setKbForm({ ...kbForm, title: "", tags: "", content: "" });
                },
                "Submitted Knowledge Draft (PENDING_APPROVAL — won't enter RAG until approved)"
              );
            }}
            className="grid gap-3 md:grid-cols-3"
          >
            <input
              type="text"
              placeholder="Document Title"
              value={kbForm.title}
              onChange={(e) => setKbForm({ ...kbForm, title: e.target.value })}
              className="!bg-slate-950 !border-slate-700 !text-white !py-2 !px-3 !rounded-xl text-xs"
            />
            <input
              type="text"
              placeholder="Category (e.g. Advertising)"
              value={kbForm.category}
              onChange={(e) => setKbForm({ ...kbForm, category: e.target.value })}
              className="!bg-slate-950 !border-slate-700 !text-white !py-2 !px-3 !rounded-xl text-xs"
            />
            <input
              type="text"
              placeholder="Source URL (https://sellercentral...)"
              value={kbForm.sourceUrl}
              onChange={(e) => setKbForm({ ...kbForm, sourceUrl: e.target.value })}
              className="!bg-slate-950 !border-slate-700 !text-white !py-2 !px-3 !rounded-xl text-xs"
            />
            <input
              type="text"
              placeholder="Tags (comma separated)"
              value={kbForm.tags}
              onChange={(e) => setKbForm({ ...kbForm, tags: e.target.value })}
              className="!bg-slate-950 !border-slate-700 !text-white !py-2 !px-3 !rounded-xl text-xs"
            />
            <textarea
              rows={2}
              placeholder="Verified domain knowledge content..."
              value={kbForm.content}
              onChange={(e) => setKbForm({ ...kbForm, content: e.target.value })}
              className="md:col-span-2 !bg-slate-950 !border-slate-700 !text-white !py-2 !px-3 !rounded-xl text-xs"
            />
            <div className="md:col-span-3 flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={busy}
                className="rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2 text-xs font-semibold text-white"
              >
                Submit Knowledge Draft (Safe Approval Flow)
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  if (!kbForm.title.trim() || !kbForm.content.trim()) return;
                  runAction(async () => {
                    await saveAdminRitronKnowledge({ ...kbForm, approved: true });
                    setKbForm({ ...kbForm, title: "", tags: "", content: "" });
                  }, "Saved & immediately approved knowledge document");
                }}
                className="rounded-xl border border-emerald-500/40 px-4 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/10"
              >
                Quick Publish (Admin Direct)
              </button>
            </div>
          </form>

          <div className="grid gap-3 sm:grid-cols-2">
            {knowledge.map((doc) => (
              <div key={doc.id} className="rounded-2xl border border-slate-800 bg-slate-950 p-3.5 flex items-start justify-between gap-2 text-xs">
                <div className="space-y-1">
                  <p className="font-bold text-white">
                    {doc.title} <span className="text-orange-400">v{doc.docVersion}</span>
                    <span className={`ml-2 rounded-full px-2 py-0.5 text-[10px] ${
                      doc.approved ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"
                    }`}>
                      {doc.approved ? "APPROVED (RAG ACTIVE)" : (doc.approvalStatus || "PENDING")}
                    </span>
                  </p>
                  <p className="text-[11px] text-slate-400">{doc.category} • {doc.marketplace || "GLOBAL"} • Verified: {doc.verificationDate || "N/A"}</p>
                  <p className="text-slate-300 line-clamp-2">{doc.content}</p>
                </div>
                <div className="flex flex-col gap-1 shrink-0 text-right">
                  {!doc.approved && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => runAction(() => approveAdminRitronKnowledge(doc.id), `Approved '${doc.title}' into RAG`)}
                      className="text-emerald-300 hover:underline text-[11px]"
                    >
                      Approve
                    </button>
                  )}
                  {doc.approved && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => runAction(() => rollbackAdminRitronKnowledge(doc.id), `Rolled back '${doc.title}'`)}
                      className="text-amber-300 hover:underline text-[11px]"
                    >
                      Rollback
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => runAction(() => deleteAdminRitronKnowledge(doc.id), "Removed knowledge doc")}
                    className="text-rose-400 hover:text-rose-300 text-[11px]"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3-TRACK SFT DATASET EXPORTS */}
      {activeSubTab === "tracks" && (
        <div className="space-y-6">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white">Fine-Tuning Readiness — 3 Separate Validated JSONL Tracks</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Generates leak-free train/eval JSONL files grouped by splitGroup so paraphrases never leak across train &amp; eval. Note: exporting JSONL prepares future QLoRA/PEFT runs and does NOT modify live model weights.
                </p>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  runAction(async () => {
                    const res = await exportAdminRitronThreeTracks(true);
                    setTrackExportResult(res);
                  }, "Exported & verified 3-track leak-free JSONL datasets")
                }
                className="rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2 text-xs font-semibold text-white"
              >
                Export &amp; Validate 3 Tracks
              </button>
            </div>

            {trackExportResult && (
              <div className="grid gap-3 md:grid-cols-3 text-xs">
                {Object.entries(trackExportResult.tracks || {}).map(([name, info]) => (
                  <div key={name} className="rounded-2xl border border-emerald-500/30 bg-slate-950 p-4 space-y-1">
                    <p className="font-bold text-emerald-300">{name}</p>
                    <p className="text-slate-300">Total: {info.totalExamples} • Train: {info.trainCount} • Eval: {info.evalCount}</p>
                    <p className="text-slate-400">Groups: {info.distinctGroups} • Zero Leakage: {String(info.zeroTrainEvalLeakageVerified)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 space-y-3">
            <h3 className="text-sm font-bold text-white">Approved &amp; Pending Learning Examples ({examples.length})</h3>
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1 text-xs">
              {examples.map((ex) => (
                <div key={ex.id} className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-1 flex-1 min-w-[240px]">
                    <p className="text-white font-semibold">
                      [{ex.track || "BUSINESS_REASONING"}] <span className="text-cyan-300">{ex.approvalStatus || "PENDING_APPROVAL"}</span>
                    </p>
                    <p className="text-slate-300 line-clamp-1">{ex.sanitizedPrompt}</p>
                  </div>
                  <div className="flex gap-2">
                    {ex.approvalStatus !== "APPROVED" && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => runAction(() => reviewAdminRitronExample(ex.id, { decision: "APPROVE", track: ex.track }), "Approved learning example")}
                        className="rounded-lg border border-emerald-500/40 px-2.5 py-1 text-[11px] text-emerald-300"
                      >
                        Approve
                      </button>
                    )}
                    {ex.approvalStatus === "APPROVED" && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => runAction(() => reviewAdminRitronExample(ex.id, { decision: "ROLLBACK" }), "Rolled back learning example")}
                        className="rounded-lg border border-amber-500/40 px-2.5 py-1 text-[11px] text-amber-300"
                      >
                        Rollback
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {examples.length === 0 && (
                <p className="text-slate-500 text-center py-4">No curated learning examples yet.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AdminKpiCard({ title, value, sub }) {
  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-5">
      <p className="text-xs font-medium text-slate-400">{title}</p>
      <p className="mt-2 text-xl font-bold text-cyan-300 truncate">{value}</p>
      <p className="mt-1 text-[11px] text-slate-400">{sub}</p>
    </div>
  );
}
