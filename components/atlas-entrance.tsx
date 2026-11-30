'use client';

/* oxlint-disable jsx-a11y/prefer-tag-over-role -- SVG group and focusable SVG markers cannot use HTML fieldset/button tags directly. Explicit roles and keyboard handlers preserve their semantics. */

import Link from 'next/link';
import { useState, useRef } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import type latest from '@/public/data/latest.json';
import { AtlasSculpture } from '@/components/atlas-sculpture';

type Project = (typeof latest.baseline.projects)[number];
const groupItems = [
  {
    title: 'Investigate',
    kind: 'terrain',
    items: [
      ['/overview', 'Alberta overview'],
      ['/project-scenario?view=walkthrough', 'Guided story'],
      ['/delivery', 'Delivery decisions'],
      ['/construction', 'Construction demand'],
    ],
  },
  {
    title: 'Compare',
    kind: 'bars',
    items: [
      ['/pressure', 'Market pressure'],
      ['/scenario', 'Scenario lab'],
      ['/historical-analog', 'Historical comparison'],
    ],
  },
  {
    title: 'Know',
    kind: 'layers',
    items: [
      ['/research', 'Research observatory'],
      ['/evidence', 'Evidence register'],
      ['/methods', 'Methods'],
    ],
  },
  {
    title: 'Verify',
    kind: 'library',
    items: [
      ['/digest', 'Evidence digest'],
      ['/downloads', 'Downloads'],
      ['/status', 'System status'],
    ],
  },
] as const;
const x = (longitude: number) => 230 + (longitude + 120) * 35;
const y = (latitude: number) => 58 + (60 - latitude) * 41;
const stageOptions = ['All', 'Proposed', 'Under Construction'] as const;
type View = 'method' | 'records' | Project;
const coords = (p: Project) => p.latitude != null && p.longitude != null;
const source = 'https://www.majorprojects.alberta.ca/';

export function AtlasEntrance({
  projects,
  asOf,
}: {
  projects: Project[];
  asOf: string;
}) {
  const [stage, setStage] = useState<(typeof stageOptions)[number]>('All');
  const [view, setView] = useState<View | null>(null);
  const [nearby, setNearby] = useState<Project[] | null>(null);
  const opener = useRef<HTMLElement | SVGElement | null>(null);
  const records = projects.filter((p) => stage === 'All' || p.stage === stage);
  const mapped = records.filter(coords);
  const open = (
    next: View,
    element: HTMLElement | SVGElement,
    cluster?: Project[],
  ) => {
    opener.current = element;
    setNearby(cluster ?? null);
    setView(next);
  };
  const openMarker = (p: Project, e: React.MouseEvent<SVGGElement>) => {
    const cluster = mapped.filter(
      (q) =>
        Math.hypot(
          x(p.longitude!) - x(q.longitude!),
          y(p.latitude!) - y(q.latitude!),
        ) < 16,
    );
    open(
      cluster.length > 1 ? 'records' : p,
      e.currentTarget,
      cluster.length > 1 ? cluster : undefined,
    );
  };
  return (
    <section className="atlas-entrance" aria-labelledby="atlas-title">
      <div className="atlas-head">
        <div>
          <p className="atlas-kicker">AI infrastructure impact / Canada</p>
          <h1 id="atlas-title">Explore the atlas.</h1>
        </div>
        <p className="atlas-stamp">Alberta pilot · Select a point</p>
      </div>
      <div className="atlas-floor">
        <div className="atlas-mapbox">
          <div className="atlas-filters">
            <span>PROJECT REGISTER / STAGE</span>
            <fieldset
              className="atlas-stage"
              aria-label="Filter by project stage"
            >
              {stageOptions.map((label) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={label === stage}
                  className={label === stage ? 'selected' : ''}
                  onClick={() => setStage(label)}
                >
                  {label === 'Under Construction' ? 'Construction' : label}
                </button>
              ))}
            </fieldset>
          </div>
          <svg
            className="terrain-map"
            viewBox="180 20 470 530"
            role="group"
            aria-label="Schematic map of Alberta project locations"
          >
            <defs>
              <linearGradient id="atlas-terrain-fill">
                <stop stopColor="#dfe8d6" />
                <stop offset="1" stopColor="#cbd9c9" />
              </linearGradient>
              <clipPath id="atlas-ab-clip">
                <path d="M230 58 H580 V509 H440 L380 465 325 402 230 304Z" />
              </clipPath>
            </defs>
            <path
              d="M230 58 H580 V509 H440 L380 465 325 402 230 304Z"
              fill="url(#atlas-terrain-fill)"
              stroke="#718a76"
              strokeWidth="1.6"
            />
            <g clipPath="url(#atlas-ab-clip)" opacity=".47" aria-hidden="true">
              {Array.from({ length: 12 }, (_, i) => {
                const a = 180 + i * 27;
                return (
                  <path
                    key={i}
                    d={`M${a} 30 C${a - 75} 150 ${a + 88} 235 ${a + 13} 360 S${a + 64} 485 ${a + 20} 560`}
                    stroke="#afc4ae"
                    strokeWidth="1.2"
                    fill="none"
                  />
                );
              })}
              {Array.from({ length: 10 }, (_, i) => {
                const a = 70 + i * 48;
                return (
                  <path
                    key={i}
                    d={`M180 ${a} C310 ${a - 36} 440 ${a + 38} 620 ${a - 18}`}
                    stroke="#eaf0df"
                    strokeWidth=".8"
                    fill="none"
                  />
                );
              })}
            </g>
            {Array.from({ length: 6 }, (_, i) => (
              <path
                key={i}
                d={`M${x(-120 + i * 2)} 42 V519`}
                stroke="#819984"
                strokeOpacity=".25"
                strokeDasharray="2 7"
              />
            ))}
            {Array.from({ length: 6 }, (_, i) => (
              <path
                key={i}
                d={`M213 ${y(50 + i * 2)} H595`}
                stroke="#819984"
                strokeOpacity=".25"
                strokeDasharray="2 7"
              />
            ))}
            {(
              [
                [-113.5, 53.53, 'Edmonton'],
                [-114.07, 51.05, 'Calgary'],
                [-111.4, 56.73, 'Fort McMurray'],
              ] as const
            ).map(([lo, la, name]) => (
              <g key={name} aria-hidden="true">
                <circle cx={x(lo)} cy={y(la)} r="2.7" fill="#4d6f66" />
                <text x={x(lo) + 9} y={y(la) - 8} className="terrain-label">
                  {name}
                </text>
              </g>
            ))}
            <text
              x="246"
              y="93"
              fill="#617765"
              fontFamily="Georgia,serif"
              fontSize="20"
              letterSpacing="3"
            >
              ALBERTA
            </text>
            <path
              d="M640 87V45M640 45l-5 10m5-10 5 10"
              stroke="#6f8375"
              fill="none"
            />
            <text x="640" y="35" textAnchor="middle" className="terrain-label">
              N
            </text>
            {mapped.map((p) => {
              const color =
                p.ai_relevance === 'enabling_power'
                  ? '#b56f46'
                  : p.stage === 'Under Construction'
                    ? '#285e52'
                    : '#688f9c';
              return (
                <g
                  className="terrain-pin"
                  key={p.project_id}
                  tabIndex={0}
                  role="button"
                  aria-label={`${p.name} · ${p.stage}`}
                  onClick={(e) => openMarker(p, e)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      open(p, e.currentTarget);
                    }
                  }}
                >
                  <circle
                    cx={x(p.longitude!)}
                    cy={y(p.latitude!)}
                    r="12"
                    fill={color}
                    opacity=".17"
                  />
                  <circle
                    className="atlas-mapdot"
                    cx={x(p.longitude!)}
                    cy={y(p.latitude!)}
                    r="6.1"
                    fill={color}
                  />
                  <title>{`${p.name} · ${p.stage}`}</title>
                </g>
              );
            })}
          </svg>
          <div className="atlas-overlay">
            <span className="atlas-small">REGISTER / {asOf}</span>
            <strong className="atlas-number" aria-live="polite">
              {records.length}
            </strong>
            <span>displayed project records</span>
            <div className="atlas-key">
              <span>
                <i className="pin-proposed" />
                Core / proposed
              </span>
              <span>
                <i className="pin-build" />
                Core / construction
              </span>
              <span>
                <i className="pin-power" />
                Enabling power
              </span>
            </div>
            {mapped.length !== records.length && (
              <span>
                {records.length - mapped.length} without coordinates; see list
              </span>
            )}
            <div className="atlas-actions">
              <button
                type="button"
                onClick={(e) => open('method', e.currentTarget)}
              >
                Source & method
              </button>
              <button
                type="button"
                onClick={(e) => open('records', e.currentTarget)}
              >
                List records
              </button>
            </div>
          </div>
          <p className="atlas-mapnote">
            Schematic map · approximate source coordinates · texture is
            illustrative
          </p>
          <Link className="atlas-more" href="/overview">
            Inspect the register →
          </Link>
        </div>
        <nav className="atlas-gallery" aria-label="Atlas exhibits">
          {groupItems.map((g, i) => (
            <section className="atlas-group" key={g.title}>
              <div className="atlas-sculpture">
                <AtlasSculpture kind={g.kind} />
              </div>
              <div>
                <p className="atlas-index">
                  EXHIBIT {String(i + 1).padStart(2, '0')}
                </p>
                <h2>{g.title}</h2>
                <div className="atlas-links">
                  {g.items.map(([href, label]) => (
                    <Link href={href} key={href}>
                      {label}
                      <span aria-hidden="true">›</span>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          ))}
        </nav>
      </div>
      <div className="atlas-footer">
        <span>Public research in development</span>
        <span>Observed ≠ inferred ≠ assumed ≠ scenario</span>
      </div>
      <Dialog
        open={view !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setView(null);
            requestAnimationFrame(() => opener.current?.focus());
          }
        }}
      >
        <DialogContent className="atlas-dialog max-h-[85dvh] overflow-y-auto sm:max-w-xl">
          {view && (
            <DialogHeader>
              <DialogTitle>
                {view === 'method'
                  ? 'Source & method'
                  : view === 'records'
                    ? 'Project records'
                    : view.name}
              </DialogTitle>
              <DialogDescription>
                {view === 'method'
                  ? 'Source and interpretation'
                  : view === 'records'
                    ? 'Select a record to inspect'
                    : `${view.project_id} · ${view.stage}`}
              </DialogDescription>
            </DialogHeader>
          )}
          {view === 'method' ? (
            <div className="space-y-3">
              <p>
                Source: Government of Alberta Major Projects inventory, as of{' '}
                {asOf}. Project records are observed; AI relevance
                classification is inferred. The map is schematic, not
                survey-grade geography.
              </p>
              <p>
                Reported values are announcements, not commitments or realized
                spend. Totals are not probability-weighted and may contain
                portfolio or phase overlap.
              </p>
              <a className="text-brand underline" href={source}>
                Alberta Major Projects inventory
              </a>
              <Link className="block text-brand underline" href="/methods">
                Methods & limitations
              </Link>
            </div>
          ) : view === 'records' ? (
            <div className="atlas-records">
              {nearby && (
                <button type="button" onClick={() => setNearby(null)}>
                  Show all {records.length} displayed records
                </button>
              )}
              {(nearby ?? records).map((p) => (
                <button
                  key={p.project_id}
                  type="button"
                  onClick={() => setView(p)}
                >
                  <strong>{p.name}</strong>
                  <small>
                    {p.municipality ?? 'Location not published'} · {p.stage}
                  </small>
                </button>
              ))}
            </div>
          ) : (
            view && (
              <div className="space-y-4">
                <dl className="atlas-record-details">
                  <dt>Developer</dt>
                  <dd>{view.developer ?? 'Not published'}</dd>
                  <dt>Municipality</dt>
                  <dd>{view.municipality ?? 'Not published'}</dd>
                  <dt>Published value</dt>
                  <dd>
                    {view.estimated_cost_cad == null
                      ? 'Not published'
                      : new Intl.NumberFormat('en-CA', {
                          style: 'currency',
                          currency: 'CAD',
                          maximumFractionDigits: 0,
                        }).format(view.estimated_cost_cad)}
                  </dd>
                  <dt>Start / end</dt>
                  <dd>
                    {view.start_year ?? 'Not published'} /{' '}
                    {view.end_year ?? 'Not published'}
                  </dd>
                  <dt>AI relevance</dt>
                  <dd>
                    {view.ai_relevance.replaceAll('_', ' ')} (
                    {view.classification_evidence_status})
                  </dd>
                  <dt>Location precision</dt>
                  <dd>{view.location_precision ?? 'Not published'}</dd>
                  <dt>Source status</dt>
                  <dd>
                    {view.source_evidence_status} · {view.as_of_date}
                  </dd>
                </dl>
                <p className="text-sm text-subtle">
                  Reported project value is an announcement, not a commitment or
                  realized spend.
                </p>
                <a className="block text-brand underline" href={source}>
                  Alberta Major Projects inventory
                </a>
                {view.project_website && (
                  <a
                    className="block text-brand underline"
                    href={view.project_website}
                  >
                    Project website
                  </a>
                )}
                <button
                  type="button"
                  className="text-brand underline"
                  onClick={() => setView('records')}
                >
                  Back to records
                </button>
              </div>
            )
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
