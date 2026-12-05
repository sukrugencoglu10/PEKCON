'use client';

import { useEffect } from 'react';
import { recordExperimentExposure } from '@/lib/ab-tracking';

export default function ABExposureTracker({
  experimentKey,
  variant,
}: {
  experimentKey: string;
  variant: string;
}) {
  useEffect(() => {
    recordExperimentExposure(experimentKey, variant);
  }, [experimentKey, variant]);

  return null;
}
