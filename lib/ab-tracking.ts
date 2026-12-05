'use client';

import { trackEvent } from '@/lib/gtm';

const STORAGE_KEY = 'pekcon_ab_variants';
const EXPOSED_PREFIX = 'pekcon_ab_exposed_';

declare global {
  interface Window {
    clarity?: (...args: unknown[]) => void;
  }
}

export function getActiveExperiments(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function recordExperimentExposure(experimentKey: string, variant: string) {
  if (typeof window === 'undefined') return;

  try {
    const current = getActiveExperiments();
    if (current[experimentKey] !== variant) {
      current[experimentKey] = variant;
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(current));
    }

    const exposedKey = `${EXPOSED_PREFIX}${experimentKey}`;
    if (sessionStorage.getItem(exposedKey) !== variant) {
      sessionStorage.setItem(exposedKey, variant);
      trackEvent('ab_exposure', {
        experiment_id: experimentKey,
        experiment_variant: variant,
      });
    }

    if (typeof window.clarity === 'function') {
      window.clarity('set', `ab_${experimentKey}`, variant);
    }
  } catch {}
}
