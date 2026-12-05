export interface FieldDwellEvent {
  field_name: string;
  dwell_ms: number;
  correction_count: number;
  step: number;
  session_id: string;
  timestamp: string;
}

// Module-level in-memory store — accumulates across requests within the same instance.
// Resets on deploy/cold start. Suitable for trend analysis over a session window.
const fieldEvents: FieldDwellEvent[] = [];
const MAX_EVENTS = 5000;

export function addFieldEvent(event: FieldDwellEvent): void {
  if (fieldEvents.length >= MAX_EVENTS) fieldEvents.shift();
  fieldEvents.push(event);
}

export function getFieldEvents(): FieldDwellEvent[] {
  return fieldEvents;
}
