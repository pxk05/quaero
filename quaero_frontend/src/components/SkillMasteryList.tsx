import React from 'react';
import { Sliders } from 'lucide-react';
import { SkillMastery } from '@/types';

interface SkillMasteryListProps {
  masteries: SkillMastery[];
  targetPercentage?: number;
}

export default function SkillMasteryList({ masteries = [], targetPercentage = 90 }: SkillMasteryListProps) {
  if (masteries.length === 0) {
    return (
      <div className="bg-surface-container-lowest rounded-3xl p-6 shadow-sm border border-surface-container-high/60 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-secondary" />
            <h3 className="text-lg font-bold text-on-surface">Skill Mastery</h3>
          </div>
          <span className="text-xs font-semibold text-outline">Target: {targetPercentage}%</span>
        </div>
        <p className="text-sm text-on-surface-variant py-4 text-center">
          Take your first benchmark quiz to establish domain mastery baselines.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-surface-container-lowest rounded-3xl p-6 shadow-sm border border-surface-container-high/60 flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sliders className="w-5 h-5 text-secondary" />
          <h3 className="text-lg font-bold text-on-surface">Skill Mastery</h3>
        </div>
        <span className="text-xs font-semibold text-outline">Target: {targetPercentage}%</span>
      </div>

      <div className="flex flex-col gap-4">
        {masteries.map((m) => (
          <div key={m.domain_name} className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center text-sm">
              <span className="font-semibold text-on-surface">{m.domain_name}</span>
              <span className="font-mono text-xs font-semibold text-on-surface-variant">
                {m.mastery_percentage}%
              </span>
            </div>
            <div className="w-full h-2.5 bg-surface-container rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700 ease-out"
                style={{
                  width: `${Math.min(100, Math.max(5, m.mastery_percentage))}%`,
                  background: 'linear-gradient(90deg, #4338CA 0%, #0D9488 100%)',
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
