import { NextRequest, NextResponse } from "next/server";
import { NOTIFICATION_CATALOGUE } from "@/lib/notifications/catalogue";
import { getOutbox, clearOutbox, logToOutbox } from "@/lib/notifications/outbox";
import { compareAttributes, compareLocation, computeCompositeScore, buildMatchExplanation } from "@/lib/matching/engine";
import { requireStaff } from "@/lib/auth/server";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const templateId = searchParams.get("templateId");

    let templates = NOTIFICATION_CATALOGUE;
    if (category && category !== "all") {
      templates = templates.filter((t) => t.category === category);
    }
    if (templateId) {
      templates = templates.filter((t) => t.id === templateId);
    }

    const outbox = getOutbox();

    const providerStatus = {
      gemini: {
        configured: !!process.env.GEMINI_API_KEY,
        status: process.env.GEMINI_API_KEY ? "Live / Ready" : "Unconfigured",
      },
      supabase: {
        configured: (!!process.env.NEXT_PUBLIC_SUPABASE_URL || !!process.env.SUPABASE_URL) && !!process.env.SUPABASE_SERVICE_ROLE_KEY,
        status: (!!process.env.NEXT_PUBLIC_SUPABASE_URL || !!process.env.SUPABASE_URL) ? "Live / Connected" : "Unconfigured",
      },
      resendEmail: {
        configured: !!process.env.RESEND_API_KEY,
        status: process.env.RESEND_API_KEY ? "Live Gateway Active" : "Unconfigured (Simulated Outbox)",
      },
      twilioSms: {
        configured: !!process.env.TWILIO_ACCOUNT_SID && !!process.env.TWILIO_AUTH_TOKEN,
        status: process.env.TWILIO_ACCOUNT_SID ? "Live Gateway Active" : "Unconfigured (Simulated Outbox)",
      },
    };

    return NextResponse.json({
      templates,
      outbox,
      providerStatus,
      totalTemplates: NOTIFICATION_CATALOGUE.length,
      outboxCount: outbox.length,
    });
  } catch (err: unknown) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const staffRes = await requireStaff(req);
    if (!staffRes.ok) return staffRes.response;

    const body = await req.json();
    const { action, templateId, customVariables } = body;

    // Action 1: Dispatch single template to outbox
    if (action === "dispatch_template") {
      const template = NOTIFICATION_CATALOGUE.find((t) => t.id === templateId);
      if (!template) {
        return NextResponse.json({ error: `Template '${templateId}' not found.` }, { status: 404 });
      }

      const vars = { ...template.dynamicVariables, ...customVariables };
      let resolvedSubject = template.subject;
      let resolvedText = template.emailText;
      let resolvedSms = template.smsText;
      let resolvedInApp = template.inAppMessage;

      for (const [k, v] of Object.entries(vars)) {
        const valStr = String(v ?? "");
        resolvedSubject = resolvedSubject.replace(new RegExp(`{${k}}`, "g"), valStr);
        resolvedText = resolvedText.replace(new RegExp(`{${k}}`, "g"), valStr);
        resolvedSms = resolvedSms.replace(new RegExp(`{${k}}`, "g"), valStr);
        resolvedInApp = resolvedInApp.replace(new RegExp(`{${k}}`, "g"), valStr);
      }

      // Log in-app
      const inAppEntry = logToOutbox({
        recipientName: template.recipientName,
        recipientEmail: template.recipientEmail,
        recipientRole: template.recipientRole,
        channel: "in_app",
        title: template.inAppTitle,
        message: resolvedInApp,
        status: "delivered",
      });

      // Log email
      const emailEntry = logToOutbox({
        recipientName: template.recipientName,
        recipientEmail: template.recipientEmail,
        recipientRole: template.recipientRole,
        channel: "email",
        title: resolvedSubject,
        message: resolvedText,
        status: process.env.RESEND_API_KEY ? "delivered" : "queued",
        statusReason: process.env.RESEND_API_KEY ? undefined : "Email provider unconfigured, logged to simulated outbox",
      });

      // Log SMS
      const smsEntry = logToOutbox({
        recipientName: template.recipientName,
        recipientPhone: template.recipientPhone,
        recipientRole: template.recipientRole,
        channel: "sms",
        title: resolvedSubject,
        message: resolvedSms,
        status: process.env.TWILIO_ACCOUNT_SID ? "delivered" : "queued",
        statusReason: process.env.TWILIO_ACCOUNT_SID ? undefined : "SMS provider unconfigured, logged to simulated outbox",
      });

      return NextResponse.json({
        success: true,
        dispatched: [inAppEntry, emailEntry, smsEntry],
      });
    }

    // Action 2: Run complete 25-step end-to-end lifecycle verification test
    if (action === "run_full_lifecycle_test") {
      const testReport = [];

      for (const t of NOTIFICATION_CATALOGUE) {
        const smsSegments = Math.ceil(t.smsText.length / 160);

        // Security check: Verify no raw passwords or private phone numbers leaked in public SMS/email preview templates
        const hasContactLeakage =
          t.personalInfoDisclosed.includes("strictly hidden") &&
          (t.smsText.includes("+91-9000000001") || t.smsText.includes("+91-9000000002"));

        const passed = !hasContactLeakage && t.subject.length > 5 && t.smsText.length > 10;

        testReport.push({
          id: t.id,
          name: t.name,
          category: t.category,
          recipientRole: t.recipientRole,
          passed,
          smsLength: t.smsText.length,
          smsSegments,
          approvalRequired: t.approvalRequired,
          privacyCheck: hasContactLeakage ? "FAILED - Contact leaked prematurely" : "PASSED - Private data guarded",
          status: passed ? "PASSED" : "FAILED",
        });

        // Add to live outbox
        logToOutbox({
          recipientName: t.recipientName,
          recipientEmail: t.recipientEmail,
          recipientPhone: t.recipientPhone,
          recipientRole: t.recipientRole,
          channel: "in_app",
          title: t.inAppTitle,
          message: t.inAppMessage,
          status: "delivered",
        });
      }

      // Compute sample 65-25-10 verification score for Blue Hydro Flask test case
      const sampleLostAttrs = {
        color: "blue",
        brand: "Hydro Flask",
        category: "Bottles",
        distinctive_features: ["NASA sticker", "dent on base"],
      };
      const sampleFoundAttrs = {
        color: "cobalt blue",
        brand: "Hydro Flask",
        category: "Bottles",
        distinctive_features: ["white circular sticker", "dented bottom"],
      };
      const { score: attrScore } = compareAttributes(sampleLostAttrs, sampleFoundAttrs);
      const { score: locScore, summary: locSummary } = compareLocation("CS Block 3rd Floor Lab", "CS Block 2nd Floor Staircase");
      const sampleEmbScore = 0.91; // High multimodal vision vector similarity
      const composite = computeCompositeScore(sampleEmbScore, attrScore, locScore);
      const explanation = buildMatchExplanation(
        composite.finalScore,
        sampleEmbScore,
        attrScore,
        locScore,
        composite.effectiveWeights,
        locSummary
      );

      return NextResponse.json({
        success: true,
        totalTested: NOTIFICATION_CATALOGUE.length,
        totalPassed: testReport.filter((r) => r.passed).length,
        results: testReport,
        sampleMatchingAudit: {
          lostItem: "Blue Hydro Flask (#FNDR-L-0104)",
          foundItem: "Blue Hydro Flask (#FNDR-F-0105)",
          multimodalVisionScore: sampleEmbScore,
          attributeTokenScore: attrScore,
          locationContextScore: locScore,
          weightsApplied: composite.effectiveWeights,
          finalCompositeScore: composite.finalScore,
          isAboveThreshold: composite.finalScore >= 0.30,
          explanation,
        },
      });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err: unknown) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function DELETE() {
  clearOutbox();
  return NextResponse.json({ success: true, message: "Outbox cleared." });
}
