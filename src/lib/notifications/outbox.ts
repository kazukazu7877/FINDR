import { NotificationChannel, DeliveryStatus } from "@/types/database";

export interface OutboxEntry {
  id: string;
  timestamp: string;
  userId?: number | null;
  recipientName: string;
  recipientEmail?: string | null;
  recipientPhone?: string | null;
  recipientRole: string;
  channel: NotificationChannel;
  title: string;
  message: string;
  status: DeliveryStatus;
  statusReason?: string;
  reportId?: number | null;
  matchId?: number | null;
  meta?: Record<string, unknown>;
}

// Global in-memory outbox array across hot-reloads
declare global {
  // eslint-disable-next-line no-var
  var __findr_notification_outbox: OutboxEntry[] | undefined;
}

if (!global.__findr_notification_outbox) {
  global.__findr_notification_outbox = [];
}

export function logToOutbox(entry: Omit<OutboxEntry, "id" | "timestamp">): OutboxEntry {
  const newEntry: OutboxEntry = {
    ...entry,
    id: `outbox-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
  };

  if (global.__findr_notification_outbox) {
    global.__findr_notification_outbox.unshift(newEntry);
    // Keep max 200 items in memory
    if (global.__findr_notification_outbox.length > 200) {
      global.__findr_notification_outbox.pop();
    }
  }

  return newEntry;
}

export function getOutbox(): OutboxEntry[] {
  return global.__findr_notification_outbox || [];
}

export function clearOutbox(): void {
  global.__findr_notification_outbox = [];
}
