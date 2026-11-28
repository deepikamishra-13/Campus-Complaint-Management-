import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  PlusCircle,
} from 'lucide-react';
import { INITIAL_BUILDINGS, MONTHLY_CAMPUS_FIXES } from '../data/initialData';
import { BuildingHealthCard, Ticket } from '../types/uniresolve';
import { SafeImage } from './SafeImage';

interface TransparencyViewProps {
  tickets: Ticket[];
  onNavigateNewReport: () => void;
  onNotify: (title: string, message: string) => void;
}

export const TransparencyView: React.FC<TransparencyViewProps> = ({
  tickets,
  onNavigateNewReport,
}) => {
  const [selectedZone, setSelectedZone] = useState<'all' | BuildingHealthCard['zone']>('all');

  const resolvedTotal = useMemo(() => {
    const liveResolved = tickets.filter(
      (t) => t.status === 'Resolved' || t.status === 'Archived'
    ).length;
    return 1245 + liveResolved;
  }, [tickets]);

  const filteredBuildings = useMemo(() => {
    if (selectedZone === 'all') return INITIAL_BUILDINGS;
    return INITIAL_BUILDINGS.filter((b) => b.zone === selectedZone);
  }, [selectedZone]);

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-on-surface">
            Campus Stats
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">
            Public summary of solved campus issues, response speed, and building status.
          </p>
        </div>

        <button
          type="button"
          onClick={onNavigateNewReport}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-xs sm:text-sm font-bold whitespace-nowrap self-start cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Report Issue</span>
        </button>
      </div>

      {/* 4 Clean KPI Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-5">
          <span className="text-xs text-on-surface-variant">Issues Fixed This Term</span>
          <p className="font-display text-2xl sm:text-3xl font-bold text-on-surface mt-1 tabular-nums">
            {resolvedTotal.toLocaleString()}
          </p>
          <span className="text-xs text-secondary font-semibold mt-1 block">94.2% completion</span>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-5">
          <span className="text-xs text-on-surface-variant">Average Fix Time</span>
          <p className="font-display text-2xl sm:text-3xl font-bold text-on-surface mt-1 tabular-nums">
            31.4 hrs
          </p>
          <span className="text-xs text-on-surface-variant mt-1 block">4.2 hrs faster than last year</span>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-5">
          <span className="text-xs text-on-surface-variant">Student Rating</span>
          <p className="font-display text-2xl sm:text-3xl font-bold text-on-surface mt-1 tabular-nums">
            4.6 / 5
          </p>
          <span className="text-xs text-on-surface-variant mt-1 block">980 verified reviews</span>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-5">
          <span className="text-xs text-on-surface-variant">Duplicates Combined</span>
          <p className="font-display text-2xl sm:text-3xl font-bold text-on-surface mt-1 tabular-nums">
            340
          </p>
          <span className="text-xs text-on-surface-variant mt-1 block">~210 staff hours saved</span>
        </div>
      </section>

      {/* Category Breakdown + Recent Completed Fixes */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
        <div className="lg:col-span-6 bg-surface-container-lowest border border-outline-variant rounded-2xl p-6">
          <h2 className="font-display text-lg font-bold text-on-surface mb-4">
            Common Campus Issues
          </h2>
          <div className="space-y-4">
            {[
              { label: 'Maintenance & Repairs', pct: 42, count: '524 reports' },
              { label: 'Wi-Fi & Classroom Tech', pct: 28, count: '349 reports' },
              { label: 'Cleanliness & Water', pct: 16, count: '200 reports' },
              { label: 'Hostel, Dining & Other', pct: 14, count: '175 reports' },
            ].map((row) => (
              <div key={row.label}>
                <div className="flex items-center justify-between text-xs sm:text-sm mb-1.5">
                  <span className="font-semibold text-on-surface">{row.label}</span>
                  <span className="text-on-surface-variant tabular-nums">
                    {row.count} · <strong className="text-secondary">{row.pct}%</strong>
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-surface-container-low overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full"
                    style={{ width: `${row.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 bg-surface-container-lowest border border-outline-variant rounded-2xl p-6">
          <h2 className="font-display text-lg font-bold text-on-surface mb-4">
            Recent Campus Improvements
          </h2>
          <div className="space-y-4">
            {MONTHLY_CAMPUS_FIXES.slice(0, 2).map((fix) => (
              <div
                key={fix.id}
                className="flex flex-col sm:flex-row gap-3.5 p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/60"
              >
                {fix.imageUrl && (
                  <SafeImage
                    src={fix.imageUrl}
                    alt={fix.title}
                    className="w-full sm:w-28 h-24 rounded-lg object-cover shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-xs text-secondary font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{fix.completedDate}</span>
                  </div>
                  <h3 className="text-sm font-bold text-on-surface mt-0.5">{fix.title}</h3>
                  <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                    {fix.summary}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Building Status Grid */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="font-display text-lg font-bold text-on-surface">
              Building Status
            </h2>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Current maintenance state across major campus buildings.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all' as const, label: 'All' },
              { id: 'library' as const, label: 'Library' },
              { id: 'science' as const, label: 'Engineering' },
              { id: 'residence' as const, label: 'Dorms' },
              { id: 'north' as const, label: 'Student Union' },
            ].map((z) => (
              <button
                key={z.id}
                type="button"
                onClick={() => setSelectedZone(z.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  selectedZone === z.id
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {z.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredBuildings.map((b) => (
            <div
              key={b.id}
              className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/60 flex flex-col justify-between gap-3"
            >
              <div>
                <span className="text-xs font-semibold text-secondary">{b.status}</span>
                <h3 className="text-sm font-bold text-on-surface mt-1">{b.name}</h3>
                <p className="text-xs text-on-surface-variant mt-0.5">{b.subtitle}</p>
              </div>
              <div className="pt-2.5 border-t border-outline-variant/60 flex items-center justify-between text-xs">
                <span className="text-on-surface-variant tabular-nums">
                  {b.openWorkorders}
                </span>
                <span className="font-bold text-on-surface tabular-nums">
                  {b.healthScore}/100
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
