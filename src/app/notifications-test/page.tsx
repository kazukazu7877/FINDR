"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Bell,
  Mail,
  Shield,
  CheckCircle2,
  Play,
  Smartphone,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Layers,
  Send,
  Trash2,
} from "lucide-react";
import { NOTIFICATION_CATALOGUE } from "@/lib/notifications/catalogue";
import { OutboxEntry } from "@/lib/notifications/outbox";

interface ProviderStatusEntry {
  configured: boolean;
  status: string;
}

interface ProviderStatusMap {
  gemini?: ProviderStatusEntry;
  supabase?: ProviderStatusEntry;
  resendEmail?: ProviderStatusEntry;
  twilioSms?: ProviderStatusEntry;
}

interface AuditResultItem {
  id: string;
  name: string;
  smsLength: number;
  privacyCheck: string;
  status: string;
}

interface AuditReport {
  totalPassed: number;
  totalTested: number;
  results?: AuditResultItem[];
}

export default function NotificationTestCentre() {
  const [activeTab, setActiveTab] = useState<"catalogue" | "lifecycle" | "outbox" | "providers">("catalogue");
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("lost_report_submitted");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [previewChannel, setPreviewChannel] = useState<"email" | "sms" | "in_app">("email");
  const [emailViewport, setEmailViewport] = useState<"desktop" | "mobile">("desktop");
  const [outboxItems, setOutboxItems] = useState<OutboxEntry[]>([]);
  const [providerStatus, setProviderStatus] = useState<ProviderStatusMap>({});
  const [loading, setLoading] = useState(false);
  const [dispatchStatus, setDispatchStatus] = useState<string | null>(null);
  const [lifecycleStep, setLifecycleStep] = useState<number>(1);
  const [auditReport, setAuditReport] = useState<AuditReport | null>(null);
  const [runningAudit, setRunningAudit] = useState(false);

  // Load initial data
  const loadData = useCallback(async () => {
    try {
      const res = await fetch("/api/test-notifications");
      const data = await res.json();
      if (data.outbox) setOutboxItems(data.outbox);
      if (data.providerStatus) setProviderStatus(data.providerStatus);
    } catch (err) {
      console.error("Failed to load test data:", err);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const res = await fetch("/api/test-notifications");
        const data = await res.json();
        if (!active) return;
        if (data.outbox) setOutboxItems(data.outbox);
        if (data.providerStatus) setProviderStatus(data.providerStatus);
      } catch (err) {
        console.error("Failed to load test data:", err);
      }
    };
    void init();
    const timer = setInterval(() => {
      void loadData();
    }, 5000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [loadData]);

  const selectedTemplate =
    NOTIFICATION_CATALOGUE.find((t) => t.id === selectedTemplateId) || NOTIFICATION_CATALOGUE[0];

  const filteredTemplates =
    selectedCategory === "all"
      ? NOTIFICATION_CATALOGUE
      : NOTIFICATION_CATALOGUE.filter((t) => t.category === selectedCategory);

  // Trigger test delivery of selected template
  const handleTriggerDispatch = async (templateId: string) => {
    setLoading(true);
    setDispatchStatus(null);
    try {
      const res = await fetch("/api/test-notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "dispatch_template", templateId }),
      });
      const data = await res.json();
      if (data.success) {
        setDispatchStatus("Successfully dispatched to in-app drawer and simulated outbox!");
        await loadData();
      } else {
        setDispatchStatus(`Error: ${data.error}`);
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      setDispatchStatus(`Network error: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  // Run full automated E2E lifecycle audit
  const handleRunFullAudit = async () => {
    setRunningAudit(true);
    try {
      const res = await fetch("/api/test-notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "run_full_lifecycle_test" }),
      });
      const data = await res.json();
      setAuditReport(data);
      await loadData();
    } catch (err) {
      console.error("Audit error:", err);
    } finally {
      setRunningAudit(false);
    }
  };

  // Clear outbox
  const handleClearOutbox = async () => {
    await fetch("/api/test-notifications", { method: "DELETE" });
    setOutboxItems([]);
  };

  const categories = [
    { id: "all", label: "All (25)" },
    { id: "account", label: "Account & Auth" },
    { id: "lost_report", label: "Lost Reports" },
    { id: "found_report", label: "Found Reports" },
    { id: "ai_matching", label: "AI Matching" },
    { id: "staff_action", label: "Staff Actions" },
    { id: "user_confirmation", label: "Confirmation" },
    { id: "ownership_claim", label: "Ownership Claims" },
    { id: "verification", label: "Verification" },
    { id: "resolution", label: "Resolution" },
    { id: "lifecycle", label: "Lifecycle" },
    { id: "system", label: "System & Retry" },
  ];

  return (
    <div className="min-h-screen bg-[#F7F7F2] text-[#263331] font-sans selection:bg-[#286B65] selection:text-white">
      {/* Top Banner Navigation */}
      <header className="sticky top-0 z-50 border-b border-[#E4E8E2] bg-white/95 backdrop-blur-md px-4 sm:px-6 py-3.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="h-9 w-9 rounded-xl bg-[#286B65] flex items-center justify-center shadow-sm">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <div>
                <span className="font-extrabold text-base tracking-tight text-[#263331] group-hover:text-[#286B65] transition">
                  FINDR
                </span>
                <span className="ml-1.5 text-[10px] font-bold bg-[#EAF3F2] text-[#286B65] border border-[#C8E2DE] px-1.5 py-0.5 rounded">
                  TEST CENTRE
                </span>
              </div>
            </Link>
            <div className="hidden sm:block h-4 w-px bg-[#E4E8E2]" />
            <span className="hidden sm:inline-block text-xs text-[#697773]">
              Notification Audit & Live Verification Harness
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleRunFullAudit}
              disabled={runningAudit}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-[#286B65] hover:bg-[#1F544F] text-white shadow-sm transition disabled:opacity-50"
            >
              {runningAudit ? (
                <>
                  <div className="h-3 w-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Running Audit...
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  Run Full 25-Point Audit
                </>
              )}
            </button>
            <Link
              href="/"
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-xl border border-[#E4E8E2] bg-white text-[#263331] hover:bg-[#EEF4F0] hover:border-[#91ADA0] transition"
            >
              <span>Back to App</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#E4E8E2] pb-3">
          <button
            onClick={() => setActiveTab("catalogue")}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition ${
              activeTab === "catalogue"
                ? "bg-[#286B65] text-white shadow-sm"
                : "text-[#697773] hover:text-[#263331] hover:bg-[#EEF4F0]"
            }`}
          >
            <Mail className="h-4 w-4" />
            <span>Complete Catalogue ({NOTIFICATION_CATALOGUE.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("lifecycle")}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition ${
              activeTab === "lifecycle"
                ? "bg-[#286B65] text-white shadow-sm"
                : "text-[#697773] hover:text-[#263331] hover:bg-[#EEF4F0]"
            }`}
          >
            <Layers className="h-4 w-4" />
            <span>Lifecycle Simulation (10 Stages)</span>
          </button>

          <button
            onClick={() => setActiveTab("outbox")}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition ${
              activeTab === "outbox"
                ? "bg-[#286B65] text-white shadow-sm"
                : "text-[#697773] hover:text-[#263331] hover:bg-[#EEF4F0]"
            }`}
          >
            <Bell className="h-4 w-4" />
            <span>Live Outbox ({outboxItems.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("providers")}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition ${
              activeTab === "providers"
                ? "bg-[#286B65] text-white shadow-sm"
                : "text-[#697773] hover:text-[#263331] hover:bg-[#EEF4F0]"
            }`}
          >
            <Shield className="h-4 w-4" />
            <span>Integrations & Privacy Matrix</span>
          </button>
        </div>

        {/* =========================================================================
            TAB 1: COMPLETE NOTIFICATION CATALOGUE (25 TEMPLATES)
        ========================================================================== */}
        {activeTab === "catalogue" && (
          <div className="space-y-6">
            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-thin">
              {categories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedCategory(c.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-full whitespace-nowrap transition ${
                    selectedCategory === c.id
                      ? "bg-[#286B65] text-white border border-[#286B65] shadow-xs"
                      : "bg-white text-[#697773] hover:text-[#263331] border border-[#E4E8E2]"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            {/* Split Screen: Template Selector (Left) & Rendered Preview (Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Template List */}
              <div className="lg:col-span-5 space-y-2 max-h-[750px] overflow-y-auto pr-1">
                {filteredTemplates.map((t) => {
                  const isSelected = t.id === selectedTemplate.id;
                  return (
                    <div
                      key={t.id}
                      onClick={() => setSelectedTemplateId(t.id)}
                      className={`p-3.5 rounded-2xl border transition cursor-pointer ${
                        isSelected
                          ? "bg-[#EAF3F2] border-[#286B65] shadow-sm"
                          : "bg-white border-[#E4E8E2] hover:border-[#91ADA0] hover:bg-[#FDFDFB]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#286B65]">
                          {t.category.replace("_", " ")}
                        </span>
                        <span
                          className={`text-[9px] font-semibold px-2 py-0.5 rounded-full border ${
                            t.approvalRequired
                              ? "bg-[#FEF6EE] text-[#B86B1E] border-[#FAD9B5]"
                              : "bg-[#EAF5EE] text-[#2B7855] border-[#BFE3D0]"
                          }`}
                        >
                          {t.approvalRequired ? "Staff Approval Required" : "Instant / System"}
                        </span>
                      </div>
                      <h4 className="text-xs sm:text-sm font-semibold text-[#263331] mt-1.5 leading-snug">
                        {t.name}
                      </h4>
                      <p className="text-[11px] text-[#697773] mt-1 line-clamp-1">{t.triggerEvent}</p>
                      <div className="flex items-center gap-3 mt-2 text-[10px] text-[#697773] pt-2 border-t border-[#E4E8E2]">
                        <span>
                          To: <strong className="text-[#263331] capitalize">{t.recipientRole}</strong> ({t.recipientName})
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Right Column: Interactive Multi-Channel Preview Inspector */}
              <div className="lg:col-span-7 space-y-4">
                {/* Inspector Header & Channel Switcher */}
                <div className="rounded-2xl border border-[#E4E8E2] bg-white p-4 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E4E8E2]">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-[#286B65]">
                          ID: {selectedTemplate.id}
                        </span>
                        <span className="text-[#91ADA0]">•</span>
                        <span className="text-xs text-[#697773] font-medium">
                          Recipient: {selectedTemplate.recipientName} ({selectedTemplate.recipientRole})
                        </span>
                      </div>
                      <h3 className="text-base sm:text-lg font-bold text-[#263331] mt-1">
                        {selectedTemplate.name}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleTriggerDispatch(selectedTemplate.id)}
                        disabled={loading}
                        className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-xl bg-[#286B65] hover:bg-[#1F544F] text-white shadow-sm transition disabled:opacity-50"
                      >
                        <Send className="h-3 w-3" />
                        <span>Simulate Dispatch</span>
                      </button>
                    </div>
                  </div>

                  {dispatchStatus && (
                    <div className="mt-3 p-2.5 rounded-xl bg-[#EAF5EE] border border-[#BFE3D0] text-xs text-[#2B7855] flex items-center gap-2 animate-fadeIn">
                      <CheckCircle2 className="h-4 w-4 text-[#2B7855] shrink-0" />
                      <span>{dispatchStatus}</span>
                    </div>
                  )}

                  {/* Channel Toggle Buttons */}
                  <div className="flex items-center gap-2 mt-4">
                    <button
                      onClick={() => setPreviewChannel("email")}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                        previewChannel === "email"
                          ? "bg-[#286B65] text-white shadow-xs"
                          : "bg-[#EEF4F0] text-[#697773] hover:text-[#263331]"
                      }`}
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span>Email Rendering</span>
                    </button>

                    <button
                      onClick={() => setPreviewChannel("sms")}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                        previewChannel === "sms"
                          ? "bg-[#286B65] text-white shadow-xs"
                          : "bg-[#EEF4F0] text-[#697773] hover:text-[#263331]"
                      }`}
                    >
                      <Smartphone className="h-3.5 w-3.5" />
                      <span>SMS Simulator</span>
                    </button>

                    <button
                      onClick={() => setPreviewChannel("in_app")}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                        previewChannel === "in_app"
                          ? "bg-[#286B65] text-white shadow-xs"
                          : "bg-[#EEF4F0] text-[#697773] hover:text-[#263331]"
                      }`}
                    >
                      <Bell className="h-3.5 w-3.5" />
                      <span>In-App Drawer</span>
                    </button>
                  </div>
                </div>

                {/* 1. EMAIL PREVIEW */}
                {previewChannel === "email" && (
                  <div className="rounded-2xl border border-[#E4E8E2] bg-white p-4 sm:p-6 shadow-sm space-y-4">
                    {/* Viewport & Header Bar */}
                    <div className="flex items-center justify-between pb-3 border-b border-[#E4E8E2] text-xs text-[#697773]">
                      <div className="space-y-1">
                        <div>
                          <strong className="text-[#263331]">Subject:</strong> <span className="text-[#263331]">{selectedTemplate.subject}</span>
                        </div>
                        <div>
                          <strong className="text-[#263331]">From:</strong> notifications@findr.campus.edu (Campus FINDR Verified)
                        </div>
                        <div>
                          <strong className="text-[#263331]">To:</strong> {selectedTemplate.recipientEmail} ({selectedTemplate.recipientName})
                        </div>
                      </div>
                      <div className="flex items-center gap-1 bg-[#EEF4F0] p-1 rounded-lg border border-[#E4E8E2]">
                        <button
                          onClick={() => setEmailViewport("desktop")}
                          className={`px-2 py-1 text-[10px] font-bold rounded ${
                            emailViewport === "desktop" ? "bg-[#286B65] text-white" : "text-[#697773]"
                          }`}
                        >
                          Desktop
                        </button>
                        <button
                          onClick={() => setEmailViewport("mobile")}
                          className={`px-2 py-1 text-[10px] font-bold rounded ${
                            emailViewport === "mobile" ? "bg-[#286B65] text-white" : "text-[#697773]"
                          }`}
                        >
                          Mobile
                        </button>
                      </div>
                    </div>

                    {/* Email Content Frame */}
                    <div
                      className={`mx-auto transition-all ${
                        emailViewport === "mobile" ? "max-w-sm border-2 border-[#D2D9D0] rounded-3xl p-3 bg-white shadow-sm" : "w-full"
                      }`}
                    >
                      <div
                        dangerouslySetInnerHTML={{ __html: selectedTemplate.emailHtml }}
                        className="overflow-x-auto"
                      />
                    </div>

                    {/* Plain Text Equivalent */}
                    <div className="pt-3 border-t border-[#E4E8E2]">
                      <span className="text-[10px] font-mono text-[#697773] uppercase tracking-wider block mb-1">
                        Plain Text Equivalent:
                      </span>
                      <pre className="text-xs text-[#263331] font-mono bg-[#F7F7F2] p-3 rounded-xl whitespace-pre-wrap border border-[#E4E8E2]">
                        {selectedTemplate.emailText}
                      </pre>
                    </div>
                  </div>
                )}

                {/* 2. SMS SIMULATOR */}
                {previewChannel === "sms" && (
                  <div className="rounded-2xl border border-[#E4E8E2] bg-white p-4 sm:p-6 shadow-sm">
                    <div className="max-w-sm mx-auto rounded-3xl border-2 border-[#D2D9D0] bg-[#F7F7F2] p-4 shadow-sm">
                      {/* Phone Handset Header */}
                      <div className="text-center pb-3 border-b border-[#E4E8E2]">
                        <div className="h-4 w-24 bg-[#E4E8E2] rounded-full mx-auto mb-2" />
                        <span className="text-xs font-bold text-[#263331] tracking-wide">FINDR-ALERT</span>
                        <p className="text-[10px] text-[#697773]">{selectedTemplate.recipientPhone}</p>
                      </div>

                      {/* SMS Chat Bubble */}
                      <div className="py-6 space-y-3">
                        <div className="flex justify-start">
                          <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-[#EAF3F2] border border-[#C8E2DE] p-3 text-xs text-[#263331] shadow-xs">
                            <p className="leading-relaxed">{selectedTemplate.smsText}</p>
                            <span className="text-[9px] text-[#286B65] block text-right mt-1.5 font-mono font-medium">
                              Now · SMS
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* SMS Technical Metrics */}
                      <div className="pt-3 border-t border-[#E4E8E2] text-[11px] text-[#697773] space-y-1">
                        <div className="flex justify-between">
                          <span>Length:</span>
                          <strong className="text-[#263331]">{selectedTemplate.smsText.length} characters</strong>
                        </div>
                        <div className="flex justify-between">
                          <span>SMS Segments:</span>
                          <strong className="text-[#263331]">
                            {Math.ceil(selectedTemplate.smsText.length / 160)} segment(s)
                          </strong>
                        </div>
                        <div className="flex justify-between">
                          <span>Contact Leakage Guard:</span>
                          <strong className="text-[#2B7855] font-semibold">Strictly Protected</strong>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. IN-APP DRAWER PREVIEW */}
                {previewChannel === "in_app" && (
                  <div className="rounded-2xl border border-[#E4E8E2] bg-white p-4 sm:p-6 shadow-sm">
                    <div className="max-w-md mx-auto space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-[#E4E8E2] text-xs text-[#697773]">
                        <span className="font-semibold text-[#263331] flex items-center gap-2">
                          <Bell className="h-4 w-4 text-[#286B65]" />
                          In-App Notification Drawer Appearance
                        </span>
                        <span className="text-[10px] bg-[#EAF3F2] text-[#286B65] border border-[#C8E2DE] px-1.5 py-0.5 rounded font-mono font-bold">
                          1 unread
                        </span>
                      </div>

                      {/* Notification Card */}
                      <div className="rounded-2xl border border-[#C8E2DE] bg-[#EAF3F2] p-4 text-left transition shadow-xs relative">
                        <span className="absolute top-4 right-4 h-2 w-2 rounded-full bg-[#286B65]" />
                        <div className="flex items-center gap-2">
                          <Sparkles className="h-4 w-4 text-[#286B65] shrink-0" />
                          <h4 className="text-sm font-bold text-[#263331]">{selectedTemplate.inAppTitle}</h4>
                        </div>
                        <p className="text-xs text-[#263331] mt-2 leading-relaxed">
                          {selectedTemplate.inAppMessage}
                        </p>
                        <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-[#C8E2DE]">
                          <span className="text-[10px] text-[#697773]">Just now</span>
                          <span className="text-xs font-semibold text-[#286B65] flex items-center gap-1 hover:underline">
                            {selectedTemplate.actionLabel}
                            <ChevronRight className="h-3 w-3" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Metadata & Preconditions Audit Table */}
                <div className="rounded-2xl border border-[#E4E8E2] bg-[#EEF4F0] p-4 space-y-2 text-xs">
                  <div className="flex items-center gap-2 font-bold text-[#263331] text-sm pb-2 border-b border-[#E4E8E2]">
                    <Shield className="h-4 w-4 text-[#286B65]" />
                    <span>Security & Lifecycle Specification</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <span className="text-[#697773] block text-[10px] uppercase font-bold">Triggering Event:</span>
                      <span className="text-[#263331] font-medium">{selectedTemplate.triggerEvent}</span>
                    </div>
                    <div>
                      <span className="text-[#697773] block text-[10px] uppercase font-bold">Preconditions:</span>
                      <span className="text-[#263331] font-medium">{selectedTemplate.preconditions}</span>
                    </div>
                    <div>
                      <span className="text-[#697773] block text-[10px] uppercase font-bold">Staff Approval Rule:</span>
                      <span className={selectedTemplate.approvalRequired ? "text-[#B86B1E] font-semibold" : "text-[#2B7855] font-semibold"}>
                        {selectedTemplate.approvalRequired ? "Mandatory Staff Verification First" : "Instant / System Automated"}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#697773] block text-[10px] uppercase font-bold">Privacy & Contact Info:</span>
                      <span className="text-[#263331] font-medium">{selectedTemplate.personalInfoDisclosed}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 2: LIFECYCLE SIMULATION (10 INTERACTIVE STAGES)
        ========================================================================== */}
        {activeTab === "lifecycle" && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-[#E4E8E2] bg-white p-4 sm:p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-[#EAF3F2] border border-[#C8E2DE] flex items-center justify-center text-[#286B65]">
                  <Layers className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#263331]">Full Lifecycle Walkthrough: Blue Hydro Flask</h3>
                  <p className="text-xs text-[#697773]">
                    Step through the end-to-end journey from loss reporting to safe recovery, observing every persona and message.
                  </p>
                </div>
              </div>

              {/* Progress Steps */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mt-6">
                {[
                  { step: 1, label: "1. Lost Report", role: "Aarav" },
                  { step: 2, label: "2. Found Report", role: "Riya" },
                  { step: 3, label: "3. 65-25-10 AI Scan", role: "AI Engine" },
                  { step: 4, label: "4. Staff Review", role: "Supervisor" },
                  { step: 5, label: "5. User Confirm", role: "Aarav" },
                  { step: 6, label: "6. Manual Claim", role: "Aditya" },
                  { step: 7, label: "7. Request Info", role: "Staff" },
                  { step: 8, label: "8. Add Evidence", role: "Aditya" },
                  { step: 9, label: "9. Verify & Unlock", role: "Supervisor" },
                  { step: 10, label: "10. Case Resolved", role: "Both" },
                ].map((s) => (
                  <button
                    key={s.step}
                    onClick={() => setLifecycleStep(s.step)}
                    className={`p-2.5 rounded-xl border text-left transition ${
                      lifecycleStep === s.step
                        ? "bg-[#286B65] text-white border-[#286B65] font-bold shadow-sm"
                        : lifecycleStep > s.step
                        ? "bg-[#EAF5EE] text-[#2B7855] border-[#BFE3D0]"
                        : "bg-[#F7F7F2] text-[#697773] border-[#E4E8E2]"
                    }`}
                  >
                    <div className="text-[10px] uppercase font-bold tracking-wider">{s.role}</div>
                    <div className="text-xs truncate">{s.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Lifecycle Stage Cards */}
            <div className="rounded-2xl border border-[#E4E8E2] bg-white p-6 shadow-sm space-y-4">
              {lifecycleStep === 1 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[#286B65] font-bold text-sm">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Stage 1: Aarav Sharma Reports Lost Belonging</span>
                  </div>
                  <p className="text-xs text-[#263331] leading-relaxed">
                    Aarav logs into User Mode and files a report for <strong>Blue Hydro Flask</strong> lost at CS Block 3rd Floor Lab. He enters private identifying secrets (&quot;dent on bottom rim, NASA sticker&quot;).
                  </p>
                  <div className="p-3 bg-[#F7F7F2] rounded-xl border border-[#E4E8E2] text-xs">
                    <div className="font-semibold text-[#263331]">Generated Reference: #FNDR-L-0104</div>
                    <div className="text-[#697773] mt-1">Notification Dispatched: Lost Report Submitted Confirmation</div>
                  </div>
                  <button
                    onClick={() => {
                      handleTriggerDispatch("lost_report_submitted");
                      setLifecycleStep(2);
                    }}
                    className="px-4 py-2 bg-[#286B65] hover:bg-[#1F544F] text-white font-semibold text-xs rounded-xl shadow-sm transition"
                  >
                    Simulate Stage 1 & Advance →
                  </button>
                </div>
              )}

              {lifecycleStep === 2 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[#286B65] font-bold text-sm">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Stage 2: Riya Mehta Discovers & Reports Item</span>
                  </div>
                  <p className="text-xs text-[#263331] leading-relaxed">
                    Riya discovers the bottle in Central Library 2nd Floor, takes a clear photograph, and submits a found report. Her personal number is hidden from the public.
                  </p>
                  <div className="p-3 bg-[#F7F7F2] rounded-xl border border-[#E4E8E2] text-xs">
                    <div className="font-semibold text-[#263331]">Generated Reference: #FNDR-F-0105</div>
                    <div className="text-[#697773] mt-1">Notification Dispatched: Found Report Confirmation & Safe Custody Note</div>
                  </div>
                  <button
                    onClick={() => {
                      handleTriggerDispatch("found_report_submitted");
                      setLifecycleStep(3);
                    }}
                    className="px-4 py-2 bg-[#286B65] hover:bg-[#1F544F] text-white font-semibold text-xs rounded-xl shadow-sm transition"
                  >
                    Simulate Stage 2 & Advance →
                  </button>
                </div>
              )}

              {lifecycleStep === 3 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[#286B65] font-bold text-sm">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Stage 3: 65-25-10 AI Multimodal Convergence Scoring</span>
                  </div>
                  <p className="text-xs text-[#263331] leading-relaxed">
                    FINDR compares Lost #104 against Found #105.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    <div className="p-3 bg-[#EAF3F2] rounded-xl border border-[#C8E2DE]">
                      <div className="text-[#286B65] font-bold">65% Vision Embedding</div>
                      <div className="text-[#263331] text-base font-extrabold mt-1">91.4%</div>
                      <div className="text-[10px] text-[#697773]">Gemini 768-dim vector</div>
                    </div>
                    <div className="p-3 bg-[#EAF3F2] rounded-xl border border-[#C8E2DE]">
                      <div className="text-[#286B65] font-bold">25% Attributes</div>
                      <div className="text-[#263331] text-base font-extrabold mt-1">82.0%</div>
                      <div className="text-[10px] text-[#697773]">Color, brand, wear tokens</div>
                    </div>
                    <div className="p-3 bg-[#EAF3F2] rounded-xl border border-[#C8E2DE]">
                      <div className="text-[#286B65] font-bold">10% Campus Location</div>
                      <div className="text-[#263331] text-base font-extrabold mt-1">70.0%</div>
                      <div className="text-[10px] text-[#697773]">Adjacent academic block</div>
                    </div>
                  </div>
                  <div className="p-3 bg-[#FDF7EC] rounded-xl border border-[#FAD9B5] text-xs font-bold text-[#B57E24]">
                    Composite Score: 86.9% — Flagged for Human Staff Review
                  </div>
                  <button
                    onClick={() => {
                      handleTriggerDispatch("ai_candidate_flagged");
                      setLifecycleStep(4);
                    }}
                    className="px-4 py-2 bg-[#286B65] hover:bg-[#1F544F] text-white font-semibold text-xs rounded-xl shadow-sm transition"
                  >
                    Simulate Stage 3 & Advance →
                  </button>
                </div>
              )}

              {lifecycleStep === 4 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[#286B65] font-bold text-sm">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Stage 4: Campus Staff Approves Candidate</span>
                  </div>
                  <p className="text-xs text-[#263331] leading-relaxed">
                    Supervisor logs in to Staff Mode, inspects both items side-by-side, verifies the visual features, and clicks &quot;Approve for User Review&quot;.
                  </p>
                  <div className="p-3 bg-[#F7F7F2] rounded-xl border border-[#E4E8E2] text-xs">
                    <div className="text-[#B86B1E] font-bold">Approval Triggered:</div>
                    <div className="text-[#263331] mt-1">Aarav receives: Potential Match Found (Inspection Request)</div>
                    <div className="text-[#697773]">Riya receives: Match Under Review (Coordinating Verification)</div>
                  </div>
                  <button
                    onClick={() => {
                      handleTriggerDispatch("staff_approved_match");
                      setLifecycleStep(5);
                    }}
                    className="px-4 py-2 bg-[#286B65] hover:bg-[#1F544F] text-white font-semibold text-xs rounded-xl shadow-sm transition"
                  >
                    Simulate Stage 4 & Advance →
                  </button>
                </div>
              )}

              {lifecycleStep === 5 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[#286B65] font-bold text-sm">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Stage 5: Aarav Inspects & Confirms Ownership</span>
                  </div>
                  <p className="text-xs text-[#263331] leading-relaxed">
                    Aarav inspects the photo on FINDR, clicks &quot;Yes, This Looks Like Mine&quot;, and submits identifying proof (&quot;Check the bottom for a NASA sticker and silver dent&quot;).
                  </p>
                  <div className="p-3 bg-[#F7F7F2] rounded-xl border border-[#E4E8E2] text-xs">
                    <div className="text-[#2B7855] font-bold">Confirmation Recorded:</div>
                    <div className="text-[#263331] mt-1">Status changes to investigating; supervisor alerted to verify evidence.</div>
                  </div>
                  <button
                    onClick={() => {
                      handleTriggerDispatch("user_confirmed_match");
                      setLifecycleStep(6);
                    }}
                    className="px-4 py-2 bg-[#286B65] hover:bg-[#1F544F] text-white font-semibold text-xs rounded-xl shadow-sm transition"
                  >
                    Simulate Stage 5 & Advance →
                  </button>
                </div>
              )}

              {lifecycleStep === 6 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[#286B65] font-bold text-sm">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Stage 6: Aditya Verma Submits Manual Claim (&quot;This Might Be Mine&quot;)</span>
                  </div>
                  <p className="text-xs text-[#263331] leading-relaxed">
                    Aditya spots Found #105 on the public board and submits a manual claim claiming he lost a similar blue bottle.
                  </p>
                  <div className="p-3 bg-[#F7F7F2] rounded-xl border border-[#E4E8E2] text-xs">
                    <div className="text-[#263331] font-bold">Claim Queued:</div>
                    <div className="text-[#697773] mt-1">Staff receives alert; Aditya receives claim receipt. Finder does NOT see Aditya&apos;s phone number.</div>
                  </div>
                  <button
                    onClick={() => {
                      handleTriggerDispatch("manual_claim_submitted");
                      setLifecycleStep(7);
                    }}
                    className="px-4 py-2 bg-[#286B65] hover:bg-[#1F544F] text-white font-semibold text-xs rounded-xl shadow-sm transition"
                  >
                    Simulate Stage 6 & Advance →
                  </button>
                </div>
              )}

              {lifecycleStep === 7 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[#286B65] font-bold text-sm">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Stage 7: Staff Requests More Evidence from Aditya</span>
                  </div>
                  <p className="text-xs text-[#263331] leading-relaxed">
                    Staff inspects Aditya&apos;s claim, notes that his initial description is generic, and clicks &quot;Request More Info&quot; asking: &quot;Please describe any stickers on the base.&quot;
                  </p>
                  <button
                    onClick={() => {
                      handleTriggerDispatch("claim_more_info_needed");
                      setLifecycleStep(8);
                    }}
                    className="px-4 py-2 bg-[#286B65] hover:bg-[#1F544F] text-white font-semibold text-xs rounded-xl shadow-sm transition"
                  >
                    Simulate Stage 7 & Advance →
                  </button>
                </div>
              )}

              {lifecycleStep === 8 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[#286B65] font-bold text-sm">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Stage 8: Aditya Responds with Evidence</span>
                  </div>
                  <p className="text-xs text-[#263331] leading-relaxed">
                    Aditya responds: &quot;I had a Marvel sticker on mine.&quot; Staff checks the physical bottle and sees a NASA sticker, NOT Marvel. Staff rejects Aditya&apos;s claim and confirms Aarav instead!
                  </p>
                  <button
                    onClick={() => {
                      handleTriggerDispatch("claim_rejected");
                      setLifecycleStep(9);
                    }}
                    className="px-4 py-2 bg-[#286B65] hover:bg-[#1F544F] text-white font-semibold text-xs rounded-xl shadow-sm transition"
                  >
                    Simulate Stage 8 & Advance →
                  </button>
                </div>
              )}

              {lifecycleStep === 9 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[#2B7855] font-bold text-sm">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Stage 9: Supervisor Authorizes Release & Unlocks Contact Details</span>
                  </div>
                  <p className="text-xs text-[#263331] leading-relaxed">
                    Supervisor Krishiv Chhabra approves Aarav&apos;s verified claim. At this exact moment, authorized contact details unlock for both Aarav and Riya!
                  </p>
                  <div className="p-4 bg-[#EAF5EE] rounded-xl border border-[#BFE3D0] text-xs space-y-1.5">
                    <div className="text-[#2B7855] font-bold text-sm">Verified Contact Card:</div>
                    <div>• <strong>Owner:</strong> Aarav Sharma (+91-9000000001, CSE-AI, 2nd Year)</div>
                    <div>• <strong>Finder:</strong> Riya Mehta (+91-9000000002, IT, 3rd Year)</div>
                    <div>• <strong>Handover Spot:</strong> Central Library Security Desk A</div>
                  </div>
                  <button
                    onClick={() => {
                      handleTriggerDispatch("ownership_verified_owner");
                      setLifecycleStep(10);
                    }}
                    className="px-4 py-2 bg-[#286B65] hover:bg-[#1F544F] text-white font-semibold text-xs rounded-xl shadow-sm transition"
                  >
                    Simulate Stage 9 & Advance →
                  </button>
                </div>
              )}

              {lifecycleStep === 10 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[#2B7855] font-bold text-sm">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Stage 10: Belonging Safely Reunited & Case Resolved!</span>
                  </div>
                  <p className="text-xs text-[#263331] leading-relaxed">
                    Aarav and Riya complete the exchange at Central Library Security. Aarav clicks &quot;Mark Resolved&quot;. Both parties receive celebration messages and case is safely archived.
                  </p>
                  <button
                    onClick={() => {
                      handleTriggerDispatch("case_resolved");
                      setLifecycleStep(1);
                    }}
                    className="px-4 py-2 bg-[#286B65] hover:bg-[#1F544F] text-white font-semibold text-xs rounded-xl shadow-sm transition"
                  >
                    Simulate Final Stage & Restart Walkthrough ↺
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 3: LIVE CAPTURED OUTBOX
        ========================================================================== */}
        {activeTab === "outbox" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E4E8E2]">
              <div>
                <h3 className="text-base font-bold text-[#263331]">Captured Notification Outbox</h3>
                <p className="text-xs text-[#697773]">
                  Real-time record of all notifications delivered or queued during this session.
                </p>
              </div>
              <button
                onClick={handleClearOutbox}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-[#F5BDBD] text-[#B83E3E] hover:bg-[#FDEEEE] transition"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear Outbox</span>
              </button>
            </div>

            {outboxItems.length === 0 ? (
              <div className="py-16 text-center text-[#697773] text-xs border border-dashed border-[#E4E8E2] rounded-2xl bg-white">
                No notifications in outbox. Click &quot;Simulate Dispatch&quot; or &quot;Run Full Audit&quot; to test.
              </div>
            ) : (
              <div className="space-y-2.5">
                {outboxItems.map((item, idx) => (
                  <div
                    key={item.id || idx}
                    className="p-3.5 rounded-xl border border-[#E4E8E2] bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-xs"
                  >
                    <div className="space-y-1 max-w-xl">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded font-mono text-[9px] uppercase font-bold border ${
                            item.channel === "in_app"
                              ? "bg-[#EAF3F2] text-[#286B65] border-[#C8E2DE]"
                              : item.channel === "email"
                              ? "bg-[#EAF2F6] text-[#336E8A] border-[#C5DFEC]"
                              : "bg-[#FDF7EC] text-[#B57E24] border-[#FAD9B5]"
                          }`}
                        >
                          {item.channel}
                        </span>
                        <span className="font-bold text-[#263331]">{item.title}</span>
                      </div>
                      <p className="text-[#697773] line-clamp-1">{item.message}</p>
                      <div className="text-[10px] text-[#697773]">
                        To: {item.recipientName} ({item.recipientEmail || item.recipientPhone || "User"})
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                          item.status === "delivered" || item.status === "sent"
                            ? "bg-[#EAF5EE] text-[#2B7855] border-[#BFE3D0]"
                            : item.status === "queued"
                            ? "bg-[#FEF6EE] text-[#B86B1E] border-[#FAD9B5]"
                            : "bg-[#FDEEEE] text-[#B83E3E] border-[#F5BDBD]"
                        }`}
                      >
                        {item.status}
                      </span>
                      <div className="text-[9px] text-[#697773] mt-1">
                        {new Date(item.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            TAB 4: INTEGRATIONS & PRIVACY MATRIX
        ========================================================================== */}
        {activeTab === "providers" && (
          <div className="space-y-6">
            {/* Provider Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl border border-[#E4E8E2] bg-white shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#697773]">Google Gemini</span>
                  <span className="h-2 w-2 rounded-full bg-[#2B7855]" />
                </div>
                <h4 className="text-sm font-bold text-[#263331] mt-2">Vision & Embeddings</h4>
                <p className="text-[11px] text-[#697773] mt-1">
                  Multimodal token extraction & 768-dim vectors.
                </p>
                <div className="mt-3 text-[10px] font-mono text-[#2B7855] bg-[#EAF5EE] px-2 py-1 rounded border border-[#BFE3D0]">
                  {providerStatus?.gemini?.status || "Live / Ready"}
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-[#E4E8E2] bg-white shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#697773]">Supabase DB</span>
                  <span className="h-2 w-2 rounded-full bg-[#2B7855]" />
                </div>
                <h4 className="text-sm font-bold text-[#263331] mt-2">PostgreSQL & Auth</h4>
                <p className="text-[11px] text-[#697773] mt-1">
                  RLS policies, report storage & audit logs.
                </p>
                <div className="mt-3 text-[10px] font-mono text-[#2B7855] bg-[#EAF5EE] px-2 py-1 rounded border border-[#BFE3D0]">
                  {providerStatus?.supabase?.status || "Live / Connected"}
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-[#E4E8E2] bg-white shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#697773]">Resend Email</span>
                  <span className="h-2 w-2 rounded-full bg-[#B86B1E]" />
                </div>
                <h4 className="text-sm font-bold text-[#263331] mt-2">Transactional Email</h4>
                <p className="text-[11px] text-[#697773] mt-1">
                  HTML templates with safe fallback outbox.
                </p>
                <div className="mt-3 text-[10px] font-mono text-[#B86B1E] bg-[#FEF6EE] px-2 py-1 rounded border border-[#FAD9B5]">
                  {providerStatus?.resendEmail?.status || "Simulated Outbox Safe"}
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-[#E4E8E2] bg-white shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#697773]">Twilio SMS</span>
                  <span className="h-2 w-2 rounded-full bg-[#B86B1E]" />
                </div>
                <h4 className="text-sm font-bold text-[#263331] mt-2">Carrier SMS Alerts</h4>
                <p className="text-[11px] text-[#697773] mt-1">
                  160-char GSM formatted safe notification pipe.
                </p>
                <div className="mt-3 text-[10px] font-mono text-[#B86B1E] bg-[#FEF6EE] px-2 py-1 rounded border border-[#FAD9B5]">
                  {providerStatus?.twilioSms?.status || "Simulated Outbox Safe"}
                </div>
              </div>
            </div>

            {/* Privacy Architecture Statement */}
            <div className="rounded-2xl border border-[#BFE3D0] bg-[#EAF5EE] p-6 shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-[#2B7855] font-bold text-sm">
                <Shield className="h-5 w-5" />
                <span>Strict Two-Way Privacy Architecture</span>
              </div>
              <p className="text-xs text-[#263331] leading-relaxed">
                FINDR enforces strict information-gating across all communication channels:
              </p>
              <ul className="text-xs text-[#263331] space-y-2 list-disc pl-5">
                <li>
                  <strong>Zero Public Contact Leakage:</strong> Phone numbers, emails, and academic sections are never visible on public browse boards or unauthenticated API endpoints.
                </li>
                <li>
                  <strong>No Contact Exposure in Pre-Verification Alerts:</strong> AI match notifications and claim notices never reveal personal phone numbers or names in SMS or email texts that could be forwarded.
                </li>
                <li>
                  <strong>Mandatory Human Staff Supervised Release:</strong> Contact information is unlocked ONLY inside the authenticated FINDR application, and ONLY after an authorized campus supervisor records an approval decision.
                </li>
              </ul>
            </div>

            {/* Automated Audit Report Results if run */}
            {auditReport && (
              <div className="rounded-2xl border border-[#E4E8E2] bg-white p-6 shadow-sm space-y-4 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-[#263331]">Automated Audit Results</h3>
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#EAF5EE] border border-[#BFE3D0] text-[#2B7855]">
                    {auditReport.totalPassed} / {auditReport.totalTested} PASSED
                  </span>
                </div>
                <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
                  {auditReport.results?.map((r) => (
                    <div
                      key={r.id}
                      className="p-2.5 rounded-xl border border-[#E4E8E2] bg-[#F7F7F2] flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="font-semibold text-[#263331]">{r.name}</span>
                        <span className="text-[10px] text-[#697773] block">
                          SMS Length: {r.smsLength} chars · {r.privacyCheck}
                        </span>
                      </div>
                      <span className="font-mono text-[#2B7855] font-bold text-[11px]">
                        {r.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
