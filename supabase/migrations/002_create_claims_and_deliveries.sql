-- Migration: Create missing claims and notification_deliveries tables
-- Required for ownership verification and notification delivery tracking

-- ============================================================
-- 1. claims — ownership verification ("This Might Be Mine")
-- ============================================================
CREATE TABLE IF NOT EXISTS claims (
  id            BIGSERIAL PRIMARY KEY,
  report_id     BIGINT NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
  claimant_id   BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  claim_reason  TEXT NOT NULL,
  identifying_details TEXT NOT NULL,
  additional_evidence TEXT,
  status        TEXT NOT NULL DEFAULT 'pending'
                CHECK (status IN ('pending', 'approved', 'rejected', 'more_info_needed')),
  staff_notes   TEXT,
  reviewed_by   TEXT,
  reviewed_at   TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index for fast lookups by report and claimant
CREATE INDEX IF NOT EXISTS idx_claims_report_id ON claims(report_id);
CREATE INDEX IF NOT EXISTS idx_claims_claimant_id ON claims(claimant_id);
CREATE INDEX IF NOT EXISTS idx_claims_status ON claims(status);

-- ============================================================
-- 2. notification_deliveries — delivery channel tracking
-- ============================================================
CREATE TABLE IF NOT EXISTS notification_deliveries (
  id                BIGSERIAL PRIMARY KEY,
  notification_id   BIGINT REFERENCES notifications(id) ON DELETE SET NULL,
  recipient_email   TEXT,
  recipient_phone   TEXT,
  channel           TEXT NOT NULL CHECK (channel IN ('email', 'sms', 'in_app')),
  status            TEXT NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending', 'queued', 'sent', 'delivered', 'failed')),
  error_message     TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notification_deliveries_notif_id ON notification_deliveries(notification_id);
CREATE INDEX IF NOT EXISTS idx_notification_deliveries_channel ON notification_deliveries(channel);
