export interface NotificationTemplate {
  id: string;
  category:
    | "account"
    | "profile"
    | "lost_report"
    | "found_report"
    | "ai_matching"
    | "staff_action"
    | "user_confirmation"
    | "ownership_claim"
    | "verification"
    | "resolution"
    | "lifecycle"
    | "system";
  name: string;
  recipientRole: "lost_reporter" | "finder" | "claimant" | "staff" | "supervisor" | "student";
  recipientName: string;
  recipientEmail: string;
  recipientPhone: string;
  triggerEvent: string;
  preconditions: string;
  approvalRequired: boolean;
  personalInfoDisclosed: string;
  channel: "email" | "sms" | "in_app" | "all";
  subject: string;
  emailHtml: string;
  emailText: string;
  smsText: string;
  inAppTitle: string;
  inAppMessage: string;
  actionUrl: string;
  actionLabel: string;
  deliveryState: "delivered" | "queued" | "simulated" | "provider_not_configured";
  dynamicVariables: Record<string, string>;
}

export const NOTIFICATION_CATALOGUE: NotificationTemplate[] = [
  // 1. Account and Registration
  {
    id: "account_registered",
    category: "account",
    name: "Account Registration & Welcome",
    recipientRole: "student",
    recipientName: "Aarav Sharma",
    recipientEmail: "aarav.test@example.com",
    recipientPhone: "+91-9000000001",
    triggerEvent: "Student completes initial registration form with verified campus credentials",
    preconditions: "Valid institutional email and 10-digit mobile number provided",
    approvalRequired: false,
    personalInfoDisclosed: "None disclosed externally; confirmation of account identity only",
    channel: "all",
    subject: "Welcome to FINDR — Campus Lost & Found Intelligence",
    emailHtml: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #0d0a1a; color: #f4f4f5; padding: 32px 24px; border-radius: 16px; max-width: 580px; margin: 0 auto; border: 1px solid #2d244a;">
        <div style="text-align: center; margin-bottom: 24px;">
          <div style="display: inline-block; background: linear-gradient(135deg, #7c3aed, #9333ea); color: #fff; font-weight: 800; font-size: 18px; padding: 8px 16px; border-radius: 10px; letter-spacing: 1px;">FINDR CAMPUS</div>
        </div>
        <h2 style="color: #ffffff; font-size: 20px; font-weight: 700; margin-bottom: 12px; text-align: center;">Welcome to FINDR, Aarav!</h2>
        <p style="color: #d4d4d8; font-size: 14px; line-height: 1.6; margin-bottom: 20px;">
          Your official campus account has been successfully registered. You can now report lost belongings, log found items you discover across campus, and receive real-time AI matching alerts.
        </p>
        <div style="background-color: #17122b; border: 1px solid #3b2d64; border-radius: 12px; padding: 16px; margin-bottom: 24px;">
          <div style="font-size: 12px; color: #a78bfa; font-weight: 600; text-transform: uppercase; margin-bottom: 8px;">Your Verified Profile</div>
          <div style="font-size: 13px; color: #e4e4e7; line-height: 1.5;">
            <div><strong>Department:</strong> Computer Science & Engineering (AI)</div>
            <div><strong>Academic Year:</strong> 2nd Year (Junior)</div>
            <div><strong>Campus Section:</strong> Section A</div>
            <div><strong>Emergency Contact:</strong> +91-9000000001 (Private)</div>
          </div>
        </div>
        <div style="text-align: center; margin-bottom: 24px;">
          <a href="https://findr-topaz.vercel.app?tab=dashboard" style="background: linear-gradient(135deg, #7c3aed, #6366f1); color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 10px; font-weight: 600; font-size: 14px; display: inline-block;">Access Your Campus Dashboard</a>
        </div>
        <div style="border-top: 1px solid #272042; padding-top: 16px; font-size: 11px; color: #71717a; text-align: center; line-height: 1.4;">
          FINDR Privacy Guarantee: Your mobile number and academic records remain strictly hidden until an official handover is verified by campus supervisors.<br />
          © 2026 FINDR Campus Intelligence. All rights reserved.
        </div>
      </div>
    `,
    emailText: "Welcome to FINDR, Aarav! Your verified profile (CSE-AI, 2nd Year, Sec A) has been created. Access your campus dashboard at https://findr-topaz.vercel.app to report or browse items.",
    smsText: "[FINDR] Welcome Aarav! Your campus profile is verified. Log in to report or track belongings: https://findr-topaz.vercel.app",
    inAppTitle: "Welcome to Campus FINDR",
    inAppMessage: "Your profile has been created with verified academic credentials. You can now submit reports and receive match alerts.",
    actionUrl: "/?tab=dashboard",
    actionLabel: "Open Dashboard",
    deliveryState: "delivered",
    dynamicVariables: {
      userName: "Aarav Sharma",
      department: "CSE-AI",
      year: "2nd Year",
      section: "Section A",
    },
  },

  // 2. Profile Completion
  {
    id: "profile_updated",
    category: "profile",
    name: "Academic Profile Completed & Saved",
    recipientRole: "student",
    recipientName: "Aarav Sharma",
    recipientEmail: "aarav.test@example.com",
    recipientPhone: "+91-9000000001",
    triggerEvent: "User updates campus academic department, section, or verified phone number",
    preconditions: "User is signed in and all 6 required profile fields are valid",
    approvalRequired: false,
    personalInfoDisclosed: "Stored securely in private database; zero public disclosure",
    channel: "all",
    subject: "Campus Profile Updated — FINDR Security Notice",
    emailHtml: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #0d0a1a; color: #f4f4f5; padding: 32px 24px; border-radius: 16px; max-width: 580px; margin: 0 auto; border: 1px solid #2d244a;">
        <h3 style="color: #ffffff; margin-top: 0;">Academic Profile Updated</h3>
        <p style="color: #d4d4d8; font-size: 14px; line-height: 1.6;">
          Hi Aarav, your student profile was updated on <strong>November 22, 2026</strong>. If you did not make this change, please contact Campus Security Desk immediately.
        </p>
        <p style="color: #a1a1aa; font-size: 12px;">Active Academic Section: CSE-AI (Sec A) · Contact: +91-9000000001</p>
      </div>
    `,
    emailText: "Hi Aarav, your student profile was updated on FINDR. If you did not make this change, report it immediately to campus supervisors.",
    smsText: "[FINDR] Security alert: Your academic profile information was updated. Check your account if this wasn't you: https://findr-topaz.vercel.app",
    inAppTitle: "Profile Details Saved",
    inAppMessage: "Your academic department, section, and contact number have been updated and encrypted.",
    actionUrl: "/?tab=dashboard",
    actionLabel: "View Profile",
    deliveryState: "delivered",
    dynamicVariables: { userName: "Aarav Sharma", updateDate: "Nov 22, 2026" },
  },

  // 3. Lost Report Submission
  {
    id: "lost_report_submitted",
    category: "lost_report",
    name: "Lost Item Report Submitted Successfully",
    recipientRole: "lost_reporter",
    recipientName: "Aarav Sharma",
    recipientEmail: "aarav.test@example.com",
    recipientPhone: "+91-9000000001",
    triggerEvent: "Student submits report for lost belonging (e.g. Blue Hydro Flask)",
    preconditions: "Title, description, category, and campus location provided",
    approvalRequired: false,
    personalInfoDisclosed: "Report reference generated; distinguishing secrets kept strictly hidden",
    channel: "all",
    subject: "Lost Report Recorded: Blue Hydro Flask (#FNDR-L-0104)",
    emailHtml: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #0d0a1a; color: #f4f4f5; padding: 32px 24px; border-radius: 16px; max-width: 580px; margin: 0 auto; border: 1px solid #2d244a;">
        <div style="color: #8b5cf6; font-size: 12px; font-weight: 700; text-transform: uppercase;">Report Confirmation</div>
        <h2 style="color: #ffffff; font-size: 20px; margin: 8px 0 16px;">We've Logged Your Lost Item</h2>
        <p style="color: #d4d4d8; font-size: 14px; line-height: 1.6;">
          Hi Aarav, your report for <strong>Blue Hydro Flask</strong> (Reference <code>#FNDR-L-0104</code>) is now active. FINDR's multimodal AI engine is indexing the description and scanning all campus found reports.
        </p>
        <div style="background-color: #17122b; border: 1px solid #3b2d64; border-radius: 12px; padding: 14px; margin: 16px 0; font-size: 13px;">
          <div><strong>Location:</strong> CS Block 3rd Floor Lab</div>
          <div><strong>Category:</strong> Personal Accessories / Bottles</div>
          <div><strong>Private Secret:</strong> Recorded securely (Staff verified only)</div>
        </div>
        <p style="color: #a1a1aa; font-size: 13px;">
          You don't need to keep refreshing. You will receive an alert as soon as our campus team reviews a candidate match.
        </p>
        <div style="text-align: center; margin: 20px 0;">
          <a href="https://findr-topaz.vercel.app?tab=my-reports" style="background: #7c3aed; color: #fff; text-decoration: none; padding: 10px 24px; border-radius: 8px; font-weight: 600; font-size: 14px; display: inline-block;">Track Report Status</a>
        </div>
      </div>
    `,
    emailText: "Hi Aarav, your report for Blue Hydro Flask (#FNDR-L-0104) is active. FINDR AI is scanning campus records. Track status: https://findr-topaz.vercel.app?tab=my-reports",
    smsText: "[FINDR] Report #FNDR-L-0104 (Blue Hydro Flask) is active. AI is scanning for matches. Track: https://findr-topaz.vercel.app/my-reports",
    inAppTitle: "Lost Report #FNDR-L-0104 Active",
    inAppMessage: "Your report for 'Blue Hydro Flask' has been recorded. AI multimodal scanning is underway.",
    actionUrl: "/?tab=my-reports",
    actionLabel: "Track Status",
    deliveryState: "delivered",
    dynamicVariables: {
      itemTitle: "Blue Hydro Flask",
      refCode: "#FNDR-L-0104",
      location: "CS Block 3rd Floor Lab",
    },
  },

  // 4. Found Report Submission
  {
    id: "found_report_submitted",
    category: "found_report",
    name: "Found Item Report Logged Successfully",
    recipientRole: "finder",
    recipientName: "Riya Mehta",
    recipientEmail: "riya.test@example.com",
    recipientPhone: "+91-9000000002",
    triggerEvent: "Student or campus member reports finding an unattended item",
    preconditions: "Item photograph, location, and discovery details uploaded",
    approvalRequired: false,
    personalInfoDisclosed: "Finder contact details hidden; public report shows general description only",
    channel: "all",
    subject: "Thank You for Reporting: Found Item (#FNDR-F-0105)",
    emailHtml: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #0d0a1a; color: #f4f4f5; padding: 32px 24px; border-radius: 16px; max-width: 580px; margin: 0 auto; border: 1px solid #2d244a;">
        <div style="color: #10b981; font-size: 12px; font-weight: 700; text-transform: uppercase;">Community Good Citizen</div>
        <h2 style="color: #ffffff; font-size: 20px; margin: 8px 0 16px;">Thank You, Riya!</h2>
        <p style="color: #d4d4d8; font-size: 14px; line-height: 1.6;">
          Your report for <strong>Blue Hydro Flask</strong> found at <strong>Central Library 2nd Floor</strong> has been recorded (Reference <code>#FNDR-F-0105</code>).
        </p>
        <p style="color: #d4d4d8; font-size: 14px; line-height: 1.6;">
          Your photo has been processed by Gemini Vision for multimodal feature extraction. The item is now listed on the Campus Browse board without exposing your personal phone number.
        </p>
        <p style="color: #a1a1aa; font-size: 12px; border-top: 1px solid #272042; padding-top: 12px;">
          Next step: If you hand over the item to Central Library Security, please notify staff so they can update custody status.
        </p>
      </div>
    `,
    emailText: "Hi Riya, thank you for reporting the Blue Hydro Flask found at Central Library. Ref #FNDR-F-0105 is active on the campus board.",
    smsText: "[FINDR] Thank you Riya! Found report #FNDR-F-0105 logged. AI is matching against student lost reports. Track: https://findr-topaz.vercel.app",
    inAppTitle: "Found Report #FNDR-F-0105 Published",
    inAppMessage: "Your found report for 'Blue Hydro Flask' is active. Thank you for helping keep campus honest and helpful!",
    actionUrl: "/?tab=my-reports",
    actionLabel: "View Report",
    deliveryState: "delivered",
    dynamicVariables: {
      itemTitle: "Blue Hydro Flask",
      refCode: "#FNDR-F-0105",
      location: "Central Library 2nd Floor",
    },
  },

  // 5. AI Processing Initiated
  {
    id: "ai_processing_started",
    category: "ai_matching",
    name: "AI Multimodal Indexing & Scanning Active",
    recipientRole: "lost_reporter",
    recipientName: "Aarav Sharma",
    recipientEmail: "aarav.test@example.com",
    recipientPhone: "+91-9000000001",
    triggerEvent: "Gemini Vision extracts structured attributes and generates 768-dim embeddings",
    preconditions: "Report stored with image or detailed visual description",
    approvalRequired: false,
    personalInfoDisclosed: "None; algorithmic status update",
    channel: "in_app",
    subject: "AI Multimodal Analysis Complete for #FNDR-L-0104",
    emailHtml: `<div>AI Multimodal Indexing Complete</div>`,
    emailText: "FINDR AI has extracted visual tokens and location attributes for your report #FNDR-L-0104.",
    smsText: "[FINDR] AI analysis active for report #FNDR-L-0104. Continuous scanning underway.",
    inAppTitle: "AI Multimodal Analysis Complete",
    inAppMessage: "Gemini Vision has extracted 14 structured attributes (color: cobalt blue, brand: Hydro Flask, condition: minor scratch). 65-25-10 scan active.",
    actionUrl: "/?tab=my-reports",
    actionLabel: "View Tracker",
    deliveryState: "delivered",
    dynamicVariables: { refCode: "#FNDR-L-0104", features: "cobalt blue, minor scratch" },
  },

  // 6. No Candidate Found (Periodic Reassurance)
  {
    id: "no_match_yet",
    category: "ai_matching",
    name: "Periodic Reassurance: Active Scan Continuing",
    recipientRole: "lost_reporter",
    recipientName: "Aarav Sharma",
    recipientEmail: "aarav.test@example.com",
    recipientPhone: "+91-9000000001",
    triggerEvent: "24-48 hours pass without a high-confidence candidate match above 0.30 threshold",
    preconditions: "Report status is active and unresolved",
    approvalRequired: false,
    personalInfoDisclosed: "None",
    channel: "all",
    subject: "Update: Your FINDR Report is Active (#FNDR-L-0104)",
    emailHtml: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #0d0a1a; color: #f4f4f5; padding: 28px 20px; border-radius: 14px; max-width: 540px; margin: 0 auto; border: 1px solid #2d244a;">
        <h3 style="color: #ffffff; margin-top: 0;">Still Looking for Your Belonging</h3>
        <p style="color: #d4d4d8; font-size: 14px; line-height: 1.6;">
          Hi Aarav, no confirmed candidate has been reported yet for your <strong>Blue Hydro Flask</strong>. Our AI engine continues to compare incoming found items around the clock.
        </p>
        <p style="color: #a1a1aa; font-size: 12px;">Tip: If you remember additional details or stickers on the bottle, you can update your report at any time.</p>
      </div>
    `,
    emailText: "Hi Aarav, FINDR is still actively scanning for your Blue Hydro Flask (#FNDR-L-0104). We will notify you the moment a candidate appears.",
    smsText: "[FINDR] Report #FNDR-L-0104: AI scan remains active across all campus blocks. We'll alert you on any match.",
    inAppTitle: "Active Scan Continuing",
    inAppMessage: "No high-confidence candidate logged yet for 'Blue Hydro Flask'. AI background monitoring is checking new incoming items.",
    actionUrl: "/?tab=my-reports",
    actionLabel: "View Details",
    deliveryState: "delivered",
    dynamicVariables: { itemTitle: "Blue Hydro Flask", refCode: "#FNDR-L-0104" },
  },

  // 7. Potential Match Identified by AI (Pre-Staff Review)
  {
    id: "ai_candidate_flagged",
    category: "ai_matching",
    name: "AI Candidate Match Flagged for Staff Inspection",
    recipientRole: "staff",
    recipientName: "Campus Supervisor",
    recipientEmail: "krishivchhabra27@gmail.com",
    recipientPhone: "+91-9876543210",
    triggerEvent: "Composite 65-25-10 score exceeds 0.30 between lost #FNDR-L-0104 and found #FNDR-F-0105",
    preconditions: "Both reports active in matching category; score computed",
    approvalRequired: false,
    personalInfoDisclosed: "Internal staff workspace only; zero student contact disclosure",
    channel: "in_app",
    subject: "Action Required: AI Match Review Queue Updated (Score: 88%)",
    emailHtml: `<div>AI Candidate Pair Available for Staff Inspection</div>`,
    emailText: "New AI Candidate Match (88% similarity) between Lost #104 and Found #105. Please inspect in Staff Mode.",
    smsText: "[FINDR STAFF] New candidate match (88%) requires review: Lost #104 & Found #105. Open Staff Mode.",
    inAppTitle: "High-Confidence AI Match Flagged",
    inAppMessage: "Candidate pairing logged (Score: 88% — Vision: 92%, Attributes: 85%, Location: 70%). Awaiting staff verification.",
    actionUrl: "/?mode=staff&tab=staff-matches",
    actionLabel: "Open Review Queue",
    deliveryState: "delivered",
    dynamicVariables: {
      score: "88%",
      lostId: "104",
      foundId: "105",
    },
  },

  // 8. Staff Approves AI Match Candidate
  {
    id: "staff_approved_match",
    category: "staff_action",
    name: "Staff Approves Candidate for Student Review",
    recipientRole: "lost_reporter",
    recipientName: "Aarav Sharma",
    recipientEmail: "aarav.test@example.com",
    recipientPhone: "+91-9000000001",
    triggerEvent: "Campus staff inspects AI candidate and clicks 'Approve for User Review'",
    preconditions: "Both items visually inspected; score and attributes deemed plausible",
    approvalRequired: true,
    personalInfoDisclosed: "Found item visual characteristics shown; finder contact remains strictly withheld",
    channel: "all",
    subject: "Good News! Potential Match Reviewed for Your Lost Item (#FNDR-L-0104)",
    emailHtml: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #0d0a1a; color: #f4f4f5; padding: 32px 24px; border-radius: 16px; max-width: 580px; margin: 0 auto; border: 1px solid #7c3aed;">
        <div style="color: #a78bfa; font-size: 12px; font-weight: 700; text-transform: uppercase;">Campus Staff Verified Match Candidate</div>
        <h2 style="color: #ffffff; font-size: 20px; margin: 8px 0 16px;">We Think Someone Found Your Belonging!</h2>
        <p style="color: #d4d4d8; font-size: 14px; line-height: 1.6;">
          Hi Aarav, our campus staff has reviewed a candidate found item matching your <strong>Blue Hydro Flask</strong>.
        </p>
        <div style="background-color: #17122b; border: 1px solid #4c1d95; border-radius: 12px; padding: 16px; margin: 20px 0;">
          <div style="color: #34d399; font-weight: 700; font-size: 14px; margin-bottom: 8px;">Staff Verification Status: Approved for Student Inspection</div>
          <div style="font-size: 13px; color: #e4e4e7; line-height: 1.5;">
            <div>• <strong>Location Found:</strong> Central Library 2nd Floor</div>
            <div>• <strong>AI Convergence Match Score:</strong> 88% Multimodal Match</div>
            <div>• <strong>Next Step:</strong> Inspect the photo on FINDR and confirm if it belongs to you</div>
          </div>
        </div>
        <div style="text-align: center; margin: 24px 0;">
          <a href="https://findr-topaz.vercel.app?tab=dashboard" style="background: linear-gradient(135deg, #7c3aed, #4f46e5); color: #fff; text-decoration: none; padding: 12px 28px; border-radius: 10px; font-weight: 600; font-size: 14px; display: inline-block;">Review Potential Match</a>
        </div>
        <p style="color: #a1a1aa; font-size: 11px; text-align: center;">
          Note: To protect student safety, contact information is only released after final ownership proof is confirmed.
        </p>
      </div>
    `,
    emailText: "Hi Aarav, good news! Campus staff approved a potential match for your Blue Hydro Flask (Score 88%). Please sign in to inspect and confirm: https://findr-topaz.vercel.app",
    smsText: "[FINDR] Good news Aarav! Staff reviewed a potential match for your Blue Hydro Flask. Review & confirm here: https://findr-topaz.vercel.app",
    inAppTitle: "Potential Match Approved for You",
    inAppMessage: "Campus staff approved an 88% match for your 'Blue Hydro Flask'. Tap to inspect the photos and confirm ownership.",
    actionUrl: "/?tab=dashboard",
    actionLabel: "Inspect Match",
    deliveryState: "delivered",
    dynamicVariables: {
      userName: "Aarav Sharma",
      itemTitle: "Blue Hydro Flask",
      score: "88%",
      location: "Central Library 2nd Floor",
    },
  },

  // 9. Staff Rejects AI Candidate
  {
    id: "staff_rejected_match",
    category: "staff_action",
    name: "Staff Rejects False AI Candidate",
    recipientRole: "staff",
    recipientName: "Campus Supervisor",
    recipientEmail: "krishivchhabra27@gmail.com",
    recipientPhone: "+91-9876543210",
    triggerEvent: "Staff marks candidate pairing as 'Dismissed / No Correlation'",
    preconditions: "Item brand/color mismatch on human visual inspection",
    approvalRequired: true,
    personalInfoDisclosed: "None; decision recorded in internal audit log",
    channel: "in_app",
    subject: "Internal Audit: AI Match #M-0089 Dismissed by Staff",
    emailHtml: `<div>AI Match Candidate Dismissed</div>`,
    emailText: "Staff dismissed match pairing between Lost #104 and Found #099. Both reports remain active.",
    smsText: "[FINDR STAFF] Match candidate #M-0089 dismissed. Reason logged in audit log.",
    inAppTitle: "Candidate Match Dismissed",
    inAppMessage: "AI candidate pair dismissed by staff (Reason: color and sticker marks do not match). Reports remain active in database.",
    actionUrl: "/?mode=staff&tab=staff-matches",
    actionLabel: "View Audit Log",
    deliveryState: "delivered",
    dynamicVariables: { matchId: "M-0089", reason: "Color and stickers do not match" },
  },

  // 10. User Confirms Match Candidate
  {
    id: "user_confirmed_match",
    category: "user_confirmation",
    name: "Lost Reporter Confirms Match & Submits Proof",
    recipientRole: "lost_reporter",
    recipientName: "Aarav Sharma",
    recipientEmail: "aarav.test@example.com",
    recipientPhone: "+91-9000000001",
    triggerEvent: "Aarav clicks 'Yes, This Is Mine' and submits distinguishing secret verification",
    preconditions: "Staff has previously approved candidate for user inspection",
    approvalRequired: false,
    personalInfoDisclosed: "Secret verification submitted into private staff review queue",
    channel: "all",
    subject: "Ownership Confirmation Received — Under Staff Verification",
    emailHtml: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #0d0a1a; color: #f4f4f5; padding: 28px 20px; border-radius: 14px; max-width: 540px; margin: 0 auto; border: 1px solid #2d244a;">
        <h3 style="color: #ffffff; margin-top: 0;">Confirmation Under Review</h3>
        <p style="color: #d4d4d8; font-size: 14px; line-height: 1.6;">
          Hi Aarav, your confirmation and private identifying details for <strong>Blue Hydro Flask</strong> have been submitted to campus supervisors.
        </p>
        <p style="color: #d4d4d8; font-size: 14px; line-height: 1.6;">
          Our staff will compare your submitted proof against the physical item custody records. You will receive an immediate notification when contact details are unlocked.
        </p>
      </div>
    `,
    emailText: "Hi Aarav, your ownership confirmation for Blue Hydro Flask was received. Staff will verify your private proof and unlock contact details shortly.",
    smsText: "[FINDR] Confirmation received for Blue Hydro Flask. Staff is verifying your proof. Updates: https://findr-topaz.vercel.app",
    inAppTitle: "Ownership Confirmation Under Review",
    inAppMessage: "You confirmed candidate #FNDR-F-0105. Staff is currently verifying your distinguishing proof.",
    actionUrl: "/?tab=my-reports",
    actionLabel: "Track Verification",
    deliveryState: "delivered",
    dynamicVariables: { itemTitle: "Blue Hydro Flask", refCode: "#FNDR-F-0105" },
  },

  // 11. User Rejects Match Candidate
  {
    id: "user_rejected_match",
    category: "user_confirmation",
    name: "Lost Reporter Declines Match Candidate",
    recipientRole: "lost_reporter",
    recipientName: "Aarav Sharma",
    recipientEmail: "aarav.test@example.com",
    recipientPhone: "+91-9000000001",
    triggerEvent: "Student inspects photo and clicks 'Not Mine'",
    preconditions: "Candidate was presented for user review",
    approvalRequired: false,
    personalInfoDisclosed: "None",
    channel: "in_app",
    subject: "Candidate Match Dismissed for Your Report",
    emailHtml: `<div>Candidate dismissed per user review</div>`,
    emailText: "Candidate pair dismissed per your review. Your report remains active and scanning.",
    smsText: "[FINDR] Candidate dismissed. Your report #FNDR-L-0104 remains active and scanning.",
    inAppTitle: "Candidate Dismissed",
    inAppMessage: "You marked candidate #FNDR-F-0098 as not yours. Your report remains active and AI continues scanning.",
    actionUrl: "/?tab=my-reports",
    actionLabel: "View Report",
    deliveryState: "delivered",
    dynamicVariables: { refCode: "#FNDR-F-0098" },
  },

  // 12. Manual Ownership Claim Submitted by Aditya
  {
    id: "manual_claim_submitted",
    category: "ownership_claim",
    name: "Student Submits Manual Ownership Claim ('This Might Be Mine')",
    recipientRole: "claimant",
    recipientName: "Aditya Verma",
    recipientEmail: "aditya.test@example.com",
    recipientPhone: "+91-9000000003",
    triggerEvent: "Aditya finds found item on campus browse board and submits ownership claim",
    preconditions: "Claimant explains reason and inputs unique identifying marks",
    approvalRequired: false,
    personalInfoDisclosed: "Stored in staff queue; finder cannot see claimant phone/email yet",
    channel: "all",
    subject: "Ownership Claim Received for Found Item #FNDR-F-0105",
    emailHtml: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #0d0a1a; color: #f4f4f5; padding: 28px 20px; border-radius: 14px; max-width: 540px; margin: 0 auto; border: 1px solid #2d244a;">
        <h3 style="color: #ffffff; margin-top: 0;">Claim Received for Staff Review</h3>
        <p style="color: #d4d4d8; font-size: 14px; line-height: 1.6;">
          Hi Aditya, your claim for <strong>Blue Hydro Flask</strong> (#FNDR-F-0105) has been submitted to campus staff.
        </p>
        <p style="color: #d4d4d8; font-size: 14px; line-height: 1.6;">
          Our supervisors review all claims manually to safeguard student belongings. You will be alerted as soon as verification completes.
        </p>
      </div>
    `,
    emailText: "Hi Aditya, your claim for Blue Hydro Flask (#FNDR-F-0105) has been submitted. Campus staff is reviewing your proof.",
    smsText: "[FINDR] Claim submitted for found item #FNDR-F-0105. Staff is reviewing your evidence. Updates: https://findr-topaz.vercel.app",
    inAppTitle: "Ownership Claim Under Review",
    inAppMessage: "Your claim for 'Blue Hydro Flask' has been recorded. Campus supervisors are verifying your submitted details.",
    actionUrl: "/?tab=my-reports",
    actionLabel: "Track Claim",
    deliveryState: "delivered",
    dynamicVariables: { claimantName: "Aditya Verma", itemTitle: "Blue Hydro Flask" },
  },

  // 13. Staff Alert for New Manual Ownership Claim
  {
    id: "staff_claim_alert",
    category: "ownership_claim",
    name: "Staff Alert: New Ownership Claim Requires Review",
    recipientRole: "staff",
    recipientName: "Campus Supervisor",
    recipientEmail: "krishivchhabra27@gmail.com",
    recipientPhone: "+91-9876543210",
    triggerEvent: "Any student submits a manual claim on a found item report",
    preconditions: "Claim record created in database with pending status",
    approvalRequired: false,
    personalInfoDisclosed: "Claimant academic details visible to authorized staff only",
    channel: "all",
    subject: "Action Required: New Ownership Claim Submitted by Aditya Verma",
    emailHtml: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #0d0a1a; color: #f4f4f5; padding: 28px 20px; border-radius: 14px; max-width: 540px; margin: 0 auto; border: 1px solid #f59e0b;">
        <div style="color: #f59e0b; font-size: 12px; font-weight: 700; text-transform: uppercase;">Staff Queue Alert</div>
        <h3 style="color: #ffffff; margin-top: 6px;">New Ownership Claim to Verify</h3>
        <p style="color: #d4d4d8; font-size: 14px; line-height: 1.5;">
          <strong>Claimant:</strong> Aditya Verma (CSE, 1st Year, Sec A)<br />
          <strong>Item:</strong> Blue Hydro Flask (Ref #FNDR-F-0105)<br />
          <strong>Claim Reason:</strong> "Lost my bottle during Chemistry lab on 2nd floor."
        </p>
        <div style="text-align: center; margin: 18px 0;">
          <a href="https://findr-topaz.vercel.app?mode=staff&tab=staff-claims" style="background: #f59e0b; color: #000; text-decoration: none; padding: 10px 20px; border-radius: 8px; font-weight: 700; font-size: 13px; display: inline-block;">Open Ownership Claims Queue</a>
        </div>
      </div>
    `,
    emailText: "STAFF ALERT: Aditya Verma submitted an ownership claim for Blue Hydro Flask (#FNDR-F-0105). Review in Staff Mode.",
    smsText: "[FINDR STAFF] New claim: Aditya Verma for Blue Hydro Flask (#105). Review at: https://findr-topaz.vercel.app",
    inAppTitle: "New Ownership Claim Requires Review",
    inAppMessage: "Claim submitted by Aditya Verma for 'Blue Hydro Flask' (Ref #105). Review submitted proof in Staff Mode.",
    actionUrl: "/?mode=staff&tab=staff-claims",
    actionLabel: "Review Claim",
    deliveryState: "delivered",
    dynamicVariables: {
      claimantName: "Aditya Verma",
      itemTitle: "Blue Hydro Flask",
      refCode: "#105",
    },
  },

  // 14. Staff Requests More Information from Claimant
  {
    id: "claim_more_info_needed",
    category: "verification",
    name: "Staff Requests Additional Ownership Evidence",
    recipientRole: "claimant",
    recipientName: "Aditya Verma",
    recipientEmail: "aditya.test@example.com",
    recipientPhone: "+91-9000000003",
    triggerEvent: "Staff clicks 'Request More Info' with specific inquiry notes",
    preconditions: "Claim status set to more_info_needed with staff explanatory note",
    approvalRequired: true,
    personalInfoDisclosed: "Staff inquiry message only; zero finder information",
    channel: "all",
    subject: "Action Required: Additional Details Needed for Your FINDR Claim",
    emailHtml: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #0d0a1a; color: #f4f4f5; padding: 28px 20px; border-radius: 14px; max-width: 540px; margin: 0 auto; border: 1px solid #3b82f6;">
        <h3 style="color: #ffffff; margin-top: 0;">Additional Details Required</h3>
        <p style="color: #d4d4d8; font-size: 14px; line-height: 1.6;">
          Hi Aditya, our campus staff reviewing your claim for <strong>Blue Hydro Flask</strong> requested one additional detail before authorizing release:
        </p>
        <div style="background-color: #17122b; border-left: 3px solid #60a5fa; padding: 12px 16px; margin: 16px 0; font-size: 13px; color: #93c5fd;">
          "Please describe any stickers on the bottom rim or the brand of the lid cap."
        </div>
        <p style="color: #d4d4d8; font-size: 13px;">Please log in to FINDR to reply with the requested evidence.</p>
        <div style="text-align: center; margin: 20px 0;">
          <a href="https://findr-topaz.vercel.app?tab=my-reports" style="background: #3b82f6; color: #fff; text-decoration: none; padding: 10px 22px; border-radius: 8px; font-weight: 600; font-size: 13px; display: inline-block;">Provide Additional Evidence</a>
        </div>
      </div>
    `,
    emailText: "Hi Aditya, campus staff needs one detail to verify your claim for Blue Hydro Flask: 'Please describe stickers on the bottom rim.' Reply at https://findr-topaz.vercel.app",
    smsText: "[FINDR] Action needed: Staff requested more info for your Blue Hydro Flask claim. Submit details: https://findr-topaz.vercel.app",
    inAppTitle: "Additional Information Requested",
    inAppMessage: "Staff requested proof: 'Please describe any stickers on the bottom rim.' Tap to submit additional evidence.",
    actionUrl: "/?tab=my-reports",
    actionLabel: "Submit Details",
    deliveryState: "delivered",
    dynamicVariables: {
      claimantName: "Aditya Verma",
      note: "Please describe any stickers on the bottom rim",
    },
  },

  // 15. Additional Evidence Resubmitted by Claimant
  {
    id: "additional_evidence_submitted",
    category: "verification",
    name: "Claimant Submits Additional Evidence",
    recipientRole: "staff",
    recipientName: "Campus Supervisor",
    recipientEmail: "krishivchhabra27@gmail.com",
    recipientPhone: "+91-9876543210",
    triggerEvent: "Aditya provides additional requested proof in response to staff inquiry",
    preconditions: "Claim previously had more_info_needed status",
    approvalRequired: false,
    personalInfoDisclosed: "New evidence viewable in staff queue",
    channel: "in_app",
    subject: "Claim Updated: Additional Evidence Received from Aditya Verma",
    emailHtml: `<div>Additional Evidence Submitted by Student</div>`,
    emailText: "Aditya Verma updated claim for Blue Hydro Flask with requested evidence. Review in Staff Mode.",
    smsText: "[FINDR STAFF] Additional evidence provided for claim #FNDR-F-0105. Ready for re-evaluation.",
    inAppTitle: "Additional Evidence Received",
    inAppMessage: "Aditya Verma replied with evidence: 'Sticker: NASA meatball logo on bottom base.' Ready for final verification.",
    actionUrl: "/?mode=staff&tab=staff-claims",
    actionLabel: "Re-evaluate Claim",
    deliveryState: "delivered",
    dynamicVariables: {
      claimantName: "Aditya Verma",
      evidence: "NASA meatball logo on bottom base",
    },
  },

  // 16. Final Staff Verification & Ownership Approved
  {
    id: "ownership_verified_owner",
    category: "verification",
    name: "Final Staff Verification: Ownership Confirmed (To Owner)",
    recipientRole: "lost_reporter",
    recipientName: "Aarav Sharma",
    recipientEmail: "aarav.test@example.com",
    recipientPhone: "+91-9000000001",
    triggerEvent: "Campus supervisor officially approves ownership claim and authorizes contact exchange",
    preconditions: "All distinctive secrets verified; supervisor records electronic signature",
    approvalRequired: true,
    personalInfoDisclosed: "Authorized contact details unlocked inside authenticated FINDR platform",
    channel: "all",
    subject: "Ownership Verified! Contact Unlocked for Blue Hydro Flask",
    emailHtml: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #0d0a1a; color: #f4f4f5; padding: 32px 24px; border-radius: 16px; max-width: 580px; margin: 0 auto; border: 1px solid #10b981;">
        <div style="color: #10b981; font-size: 12px; font-weight: 700; text-transform: uppercase;">Official Staff Verification Complete</div>
        <h2 style="color: #ffffff; font-size: 20px; margin: 8px 0 16px;">Your Belonging is Ready for Handover!</h2>
        <p style="color: #d4d4d8; font-size: 14px; line-height: 1.6;">
          Hi Aarav, great news! Campus Supervisor <strong>Krishiv Chhabra</strong> has verified your ownership for <strong>Blue Hydro Flask</strong>.
        </p>
        <div style="background-color: #17122b; border: 1px solid #065f46; border-radius: 12px; padding: 16px; margin: 20px 0;">
          <div style="color: #34d399; font-weight: 700; font-size: 14px; margin-bottom: 8px;">Authorized Contact Information Unlocked:</div>
          <div style="font-size: 13px; color: #e4e4e7; line-height: 1.5;">
            <div>• <strong>Finder:</strong> Riya Mehta (IT Department, 3rd Year)</div>
            <div>• <strong>Handover Location:</strong> Central Library Security Desk A</div>
            <div>• <strong>Supervisor Authorized:</strong> Yes (Official Case #CSE-2026-088)</div>
          </div>
        </div>
        <div style="text-align: center; margin: 24px 0;">
          <a href="https://findr-topaz.vercel.app?tab=my-reports" style="background: #10b981; color: #000; text-decoration: none; padding: 12px 28px; border-radius: 10px; font-weight: 700; font-size: 14px; display: inline-block;">View Handover Details</a>
        </div>
        <p style="color: #a1a1aa; font-size: 11px; text-align: center;">
          Always conduct handovers in designated on-campus public areas or security checkpoints.
        </p>
      </div>
    `,
    emailText: "Hi Aarav, your ownership for Blue Hydro Flask has been verified by campus staff! Sign in to view authorized contact info: https://findr-topaz.vercel.app",
    smsText: "[FINDR] Great news Aarav! Ownership verified for Blue Hydro Flask. Contact details unlocked on FINDR: https://findr-topaz.vercel.app",
    inAppTitle: "Ownership Verified — Contact Unlocked",
    inAppMessage: "Staff verified your ownership for 'Blue Hydro Flask'! You can now view authorized handover contact details.",
    actionUrl: "/?tab=my-reports",
    actionLabel: "View Handover",
    deliveryState: "delivered",
    dynamicVariables: {
      userName: "Aarav Sharma",
      itemTitle: "Blue Hydro Flask",
      supervisorName: "Krishiv Chhabra",
      finderName: "Riya Mehta",
    },
  },

  // 17. Finder Notification: Owner Verified
  {
    id: "ownership_verified_finder",
    category: "verification",
    name: "Finder Notification: Owner Verified & Handover Authorized",
    recipientRole: "finder",
    recipientName: "Riya Mehta",
    recipientEmail: "riya.test@example.com",
    recipientPhone: "+91-9000000002",
    triggerEvent: "Supervisor completes verification of claimant",
    preconditions: "Item was found and reported by Riya",
    approvalRequired: true,
    personalInfoDisclosed: "Verified owner name and academic contact unlocked",
    channel: "all",
    subject: "Owner Verified for Item You Found: Blue Hydro Flask",
    emailHtml: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #0d0a1a; color: #f4f4f5; padding: 32px 24px; border-radius: 16px; max-width: 580px; margin: 0 auto; border: 1px solid #10b981;">
        <h2 style="color: #ffffff; font-size: 20px; margin: 0 0 16px;">Owner Verified, Riya!</h2>
        <p style="color: #d4d4d8; font-size: 14px; line-height: 1.6;">
          Campus staff has verified <strong>Aarav Sharma</strong> as the rightful owner of the <strong>Blue Hydro Flask</strong> you reported finding.
        </p>
        <p style="color: #d4d4d8; font-size: 14px; line-height: 1.6;">
          You can now view the authorized contact details on FINDR to coordinate safe return, or deposit the item at the Central Library Supervisor Desk.
        </p>
        <div style="text-align: center; margin: 24px 0;">
          <a href="https://findr-topaz.vercel.app?tab=my-reports" style="background: #10b981; color: #000; text-decoration: none; padding: 12px 28px; border-radius: 10px; font-weight: 700; font-size: 14px; display: inline-block;">View Handover Coordination</a>
        </div>
      </div>
    `,
    emailText: "Hi Riya, the owner of Blue Hydro Flask has been verified (Aarav Sharma). Visit FINDR to view handover instructions.",
    smsText: "[FINDR] Hi Riya, owner verified for Blue Hydro Flask (Aarav Sharma). Coordinate safe handover: https://findr-topaz.vercel.app",
    inAppTitle: "Belonging Owner Verified",
    inAppMessage: "The rightful owner for 'Blue Hydro Flask' has been verified (Aarav Sharma). Safe handover is now authorized.",
    actionUrl: "/?tab=my-reports",
    actionLabel: "View Handover",
    deliveryState: "delivered",
    dynamicVariables: {
      finderName: "Riya Mehta",
      ownerName: "Aarav Sharma",
      itemTitle: "Blue Hydro Flask",
    },
  },

  // 18. Ownership Claim Rejected
  {
    id: "claim_rejected",
    category: "verification",
    name: "Staff Rejects Insufficient Ownership Claim",
    recipientRole: "claimant",
    recipientName: "Aditya Verma",
    recipientEmail: "aditya.test@example.com",
    recipientPhone: "+91-9000000003",
    triggerEvent: "Staff reviews proof and determines it does not match item custody characteristics",
    preconditions: "Staff provides formal rejection reason",
    approvalRequired: true,
    personalInfoDisclosed: "Zero finder information disclosed; decision reason communicated",
    channel: "all",
    subject: "Claim Review Decision: Blue Hydro Flask (#FNDR-F-0105)",
    emailHtml: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #0d0a1a; color: #f4f4f5; padding: 28px 20px; border-radius: 14px; max-width: 540px; margin: 0 auto; border: 1px solid #ef4444;">
        <h3 style="color: #ffffff; margin-top: 0;">Claim Verification Decision</h3>
        <p style="color: #d4d4d8; font-size: 14px; line-height: 1.6;">
          Hi Aditya, our campus staff was unable to confirm your ownership for <strong>Blue Hydro Flask</strong> (#FNDR-F-0105).
        </p>
        <div style="background-color: #1c1322; border-left: 3px solid #ef4444; padding: 12px 16px; margin: 16px 0; font-size: 13px; color: #fca5a5;">
          <strong>Reason:</strong> Submitted distinguishing features did not match the physical markings on the recovered item.
        </div>
        <p style="color: #a1a1aa; font-size: 12px;">If you have further proof, you may visit the Campus Supervisor Desk in person.</p>
      </div>
    `,
    emailText: "Hi Aditya, your claim for Blue Hydro Flask could not be confirmed. Reason: Distinguishing features did not match physical item.",
    smsText: "[FINDR] Update: Your claim for #FNDR-F-0105 could not be confirmed. Visit Campus Security for manual review.",
    inAppTitle: "Claim Decision: Not Confirmed",
    inAppMessage: "Your claim for 'Blue Hydro Flask' could not be confirmed. Reason: Identifying marks did not match physical item.",
    actionUrl: "/?tab=my-reports",
    actionLabel: "View Decision",
    deliveryState: "delivered",
    dynamicVariables: {
      claimantName: "Aditya Verma",
      reason: "Identifying marks did not match physical item",
    },
  },

  // 19. Manual Match Created by Staff
  {
    id: "manual_match_created",
    category: "staff_action",
    name: "Staff Pairs Reports Manually (No AI Score)",
    recipientRole: "lost_reporter",
    recipientName: "Aarav Sharma",
    recipientEmail: "aarav.test@example.com",
    recipientPhone: "+91-9000000001",
    triggerEvent: "Supervisor manually pairs two records through Staff Mode interface",
    preconditions: "Staff provides manual matching reason and supervisor signature",
    approvalRequired: true,
    personalInfoDisclosed: "Pairing details shown; contact withheld until confirmed",
    channel: "all",
    subject: "Manual Match Suggested by Campus Staff: Blue Hydro Flask",
    emailHtml: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #0d0a1a; color: #f4f4f5; padding: 28px 20px; border-radius: 14px; max-width: 540px; margin: 0 auto; border: 1px solid #8b5cf6;">
        <h3 style="color: #ffffff; margin-top: 0;">Staff-Identified Match</h3>
        <p style="color: #d4d4d8; font-size: 14px; line-height: 1.6;">
          Hi Aarav, a campus supervisor manually identified a potential match for your <strong>Blue Hydro Flask</strong> based on physical inquiry records.
        </p>
        <p style="color: #d4d4d8; font-size: 13px;">Please log in to inspect the match details and confirm ownership.</p>
      </div>
    `,
    emailText: "Hi Aarav, a campus supervisor manually identified a potential match for your Blue Hydro Flask. Review at https://findr-topaz.vercel.app",
    smsText: "[FINDR] Staff manually identified a potential match for your Blue Hydro Flask. Review: https://findr-topaz.vercel.app",
    inAppTitle: "Manual Staff Match Created",
    inAppMessage: "Campus supervisor created a manual pairing for your 'Blue Hydro Flask'. Tap to review.",
    actionUrl: "/?tab=dashboard",
    actionLabel: "Review Pairing",
    deliveryState: "delivered",
    dynamicVariables: { itemTitle: "Blue Hydro Flask" },
  },

  // 20. Recovery Coordination Instructions
  {
    id: "recovery_coordination",
    category: "resolution",
    name: "On-Campus Handover Safety & Coordination Guidelines",
    recipientRole: "student",
    recipientName: "Aarav Sharma",
    recipientEmail: "aarav.test@example.com",
    recipientPhone: "+91-9000000001",
    triggerEvent: "Both parties view the unlocked contact card",
    preconditions: "Final staff authorization completed",
    approvalRequired: false,
    personalInfoDisclosed: "Campus handover tips; reminders to meet in well-lit public areas",
    channel: "in_app",
    subject: "Safety Guidelines for Campus Belonging Handover",
    emailHtml: `<div>Campus Handover Guidelines</div>`,
    emailText: "Reminder: Complete item handovers at Central Library Security Desk or faculty building reception.",
    smsText: "[FINDR] Handover tip: Meet in public campus areas (e.g. Library Desk) for safe recovery.",
    inAppTitle: "Safe Handover Guidelines",
    inAppMessage: "Meet in designated public locations (Central Library Desk or Block B Security). Confirm once item is in hand.",
    actionUrl: "/?tab=my-reports",
    actionLabel: "Handover Tips",
    deliveryState: "delivered",
    dynamicVariables: {},
  },

  // 21. Case Marked as Resolved
  {
    id: "case_resolved",
    category: "resolution",
    name: "Belonging Successfully Recovered & Reunited",
    recipientRole: "lost_reporter",
    recipientName: "Aarav Sharma",
    recipientEmail: "aarav.test@example.com",
    recipientPhone: "+91-9000000001",
    triggerEvent: "Student or staff clicks 'Confirm Handover Complete / Mark Resolved'",
    preconditions: "Item physically in owner's possession",
    approvalRequired: true,
    personalInfoDisclosed: "Case closed in database; historical archive preserved",
    channel: "all",
    subject: "Case Resolved: Blue Hydro Flask Safely Reunited!",
    emailHtml: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #0d0a1a; color: #f4f4f5; padding: 32px 24px; border-radius: 16px; max-width: 580px; margin: 0 auto; border: 1px solid #10b981; text-align: center;">
        <div style="font-size: 36px; margin-bottom: 8px;">🎉</div>
        <h2 style="color: #ffffff; font-size: 22px; margin: 0 0 12px;">Safely Reunited!</h2>
        <p style="color: #d4d4d8; font-size: 14px; line-height: 1.6; max-width: 480px; margin: 0 auto 20px;">
          Your case for <strong>Blue Hydro Flask</strong> (#FNDR-L-0104) has been marked as <strong>Resolved</strong>. We're thrilled that your belonging found its way back to you!
        </p>
        <p style="color: #a1a1aa; font-size: 12px; margin-bottom: 24px;">
          Special thanks to Riya Mehta and our campus supervisors for coordinating this safe return.
        </p>
        <div style="border-top: 1px solid #272042; padding-top: 16px; font-size: 11px; color: #71717a;">
          FINDR Campus Platform · Bringing Lost Belongings Home
        </div>
      </div>
    `,
    emailText: "Congratulations Aarav! Your case for Blue Hydro Flask (#FNDR-L-0104) is officially resolved. Thank you for using FINDR!",
    smsText: "[FINDR] Case Resolved! Blue Hydro Flask is safely back with you. Thank you for using campus FINDR!",
    inAppTitle: "Case Resolved — Reunited!",
    inAppMessage: "Your report for 'Blue Hydro Flask' has been marked as resolved. We hope you're happy to have it back!",
    actionUrl: "/?tab=my-reports",
    actionLabel: "View Archive",
    deliveryState: "delivered",
    dynamicVariables: { itemTitle: "Blue Hydro Flask", refCode: "#FNDR-L-0104" },
  },

  // 22. Report Updated
  {
    id: "report_updated",
    category: "lifecycle",
    name: "Report Details Updated by User",
    recipientRole: "lost_reporter",
    recipientName: "Aarav Sharma",
    recipientEmail: "aarav.test@example.com",
    recipientPhone: "+91-9000000001",
    triggerEvent: "User modifies description, campus location, or uploads additional photos",
    preconditions: "Report is currently active and unresolved",
    approvalRequired: false,
    personalInfoDisclosed: "None",
    channel: "in_app",
    subject: "Report Updated for #FNDR-L-0104",
    emailHtml: `<div>Report Details Updated</div>`,
    emailText: "Your report #FNDR-L-0104 was updated. AI features have been re-indexed.",
    smsText: "[FINDR] Report #FNDR-L-0104 updated with new information.",
    inAppTitle: "Report Updated",
    inAppMessage: "Your edits to 'Blue Hydro Flask' have been saved. AI embeddings have been updated.",
    actionUrl: "/?tab=my-reports",
    actionLabel: "View Report",
    deliveryState: "delivered",
    dynamicVariables: { refCode: "#FNDR-L-0104" },
  },

  // 23. Report Withdrawn
  {
    id: "report_withdrawn",
    category: "lifecycle",
    name: "Report Withdrawn by Student",
    recipientRole: "lost_reporter",
    recipientName: "Aarav Sharma",
    recipientEmail: "aarav.test@example.com",
    recipientPhone: "+91-9000000001",
    triggerEvent: "Student marks 'Found on My Own / Withdraw Report'",
    preconditions: "User confirms withdrawal",
    approvalRequired: false,
    personalInfoDisclosed: "Report status changed to withdrawn",
    channel: "in_app",
    subject: "Report Withdrawn: Blue Hydro Flask",
    emailHtml: `<div>Report Withdrawn</div>`,
    emailText: "Your report #FNDR-L-0104 has been withdrawn from campus scanning.",
    smsText: "[FINDR] Report #FNDR-L-0104 has been withdrawn per your request.",
    inAppTitle: "Report Withdrawn",
    inAppMessage: "Report #FNDR-L-0104 has been removed from active matching.",
    actionUrl: "/?tab=my-reports",
    actionLabel: "View History",
    deliveryState: "delivered",
    dynamicVariables: { refCode: "#FNDR-L-0104" },
  },

  // 24. Report Expiry Warning (30-day Active Milestone)
  {
    id: "report_expiry_notice",
    category: "lifecycle",
    name: "30-Day Active Status Milestone & Refresh Prompt",
    recipientRole: "lost_reporter",
    recipientName: "Aarav Sharma",
    recipientEmail: "aarav.test@example.com",
    recipientPhone: "+91-9000000001",
    triggerEvent: "Report has remained active for 30 days without resolution",
    preconditions: "Status active, 30 days elapsed",
    approvalRequired: false,
    personalInfoDisclosed: "None",
    channel: "all",
    subject: "Status Check: Is Your Blue Hydro Flask Still Missing?",
    emailHtml: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #0d0a1a; color: #f4f4f5; padding: 28px 20px; border-radius: 14px; max-width: 540px; margin: 0 auto; border: 1px solid #2d244a;">
        <h3 style="color: #ffffff; margin-top: 0;">Monthly Report Status Check</h3>
        <p style="color: #d4d4d8; font-size: 14px; line-height: 1.6;">
          Hi Aarav, your report for <strong>Blue Hydro Flask</strong> (#FNDR-L-0104) has been active for 30 days.
        </p>
        <p style="color: #d4d4d8; font-size: 14px; line-height: 1.6;">
          If you have already recovered your belonging, please mark it as resolved. If it is still missing, no action is needed—FINDR continues scanning!
        </p>
      </div>
    `,
    emailText: "Hi Aarav, your report #FNDR-L-0104 has been active for 30 days. Let us know if you still need it active: https://findr-topaz.vercel.app",
    smsText: "[FINDR] Report #FNDR-L-0104 check: Still missing? Keep it active or resolve: https://findr-topaz.vercel.app",
    inAppTitle: "30-Day Report Check",
    inAppMessage: "Your report for 'Blue Hydro Flask' has been active for 30 days. Tap to keep active or resolve.",
    actionUrl: "/?tab=my-reports",
    actionLabel: "Review Report",
    deliveryState: "delivered",
    dynamicVariables: { itemTitle: "Blue Hydro Flask", refCode: "#FNDR-L-0104" },
  },

  // 25. Delivery Failure & Retry Notification
  {
    id: "delivery_failure_retry",
    category: "system",
    name: "SMS/Email Provider Failure & Automatic Outbox Retry",
    recipientRole: "staff",
    recipientName: "System Administrator",
    recipientEmail: "krishivchhabra27@gmail.com",
    recipientPhone: "+91-9876543210",
    triggerEvent: "External gateway timeout or unconfigured provider response",
    preconditions: "Gateway returns 4xx/5xx or simulated sandbox fallback",
    approvalRequired: false,
    personalInfoDisclosed: "Error diagnostic message; no student credential exposure",
    channel: "all",
    subject: "FINDR Alert: Outbox Delivery Queued / Retry Scheduled",
    emailHtml: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #0d0a1a; color: #f4f4f5; padding: 28px 20px; border-radius: 14px; max-width: 540px; margin: 0 auto; border: 1px solid #ef4444;">
        <div style="color: #ef4444; font-size: 12px; font-weight: 700; text-transform: uppercase;">Delivery Channel Diagnostic</div>
        <h3 style="color: #ffffff; margin-top: 6px;">Provider Unconfigured / Outbox Fallback</h3>
        <p style="color: #d4d4d8; font-size: 13px; line-height: 1.5;">
          External transactional email/SMS gateway is operating in safe sandbox mode. Notification logged to in-app notification drawer and captured test outbox. Zero student message loss.
        </p>
      </div>
    `,
    emailText: "FINDR Gateway: External provider not configured. Notification captured in safe outbox log.",
    smsText: "[FINDR SYSTEM] Gateway note: Notification safely logged to in-app outbox.",
    inAppTitle: "Channel Logged to Outbox",
    inAppMessage: "External SMS/Email provider unconfigured. Notification safely delivered via in-app channel.",
    actionUrl: "/?tab=dashboard",
    actionLabel: "View Drawer",
    deliveryState: "queued",
    dynamicVariables: { channel: "SMS / Email", status: "Queued in Outbox" },
  },
];
