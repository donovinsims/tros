import React from 'react';
import { Segmented } from '../native/Segmented';

const TIP_OPTIONS = [
  { label: 'None', value: '0' },
  { label: '10%', value: '10' },
  { label: '15%', value: '15' },
  { label: '20%', value: '20' },
];

export function TipSelector({ pct, onChange }: { pct: number; onChange: (pct: number) => void }) {
  return (
    <Segmented
      testID="tip-segment"
      options={TIP_OPTIONS}
      value={String([0, 10, 15, 20].includes(pct) ? pct : 15)}
      onChange={(v) => onChange(Number(v))}
    />
  );
}
