// =====================================================================
//  Tools UI kit — the pieces every tool screen is built from (docs/TOOLS-BLUEPRINT.md §5d)
//  · Thumb-first: 48 px targets, numbers typed in any digits (num-input.ts), a problem shown under the field, never a zero
//    for "nothing typed". Results are big and LTR; every calculation can show its working.
//  · The export bar is a `.foot` bar (pads for the home indicator itself); the preview draws the same pages as the PDF.
// =====================================================================
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ArrowDown, ArrowUp, ChevronDown, Copy, Eye, FileDown, FileSpreadsheet, FileText, Plus, Share2, SlidersHorizontal, Trash2, X } from "lucide-react";
import { numInputProblem, type NumInputRule } from "../lib/num-input";
import { FilterChip, Num } from "./primitives";
import { RollNumber } from "./roll";
import { portalHost } from "./portal";
import { MenuField } from "./menu";
import type { DrawPage, TraceStep } from "../doc/model";

// ---- inputs ----
export function NumField({ label, value, onChange, unit, hint, rule, compact = false, ...p }: {
  label: string; value: string; onChange: (v: string) => void; unit?: string; hint?: string; rule?: NumInputRule; compact?: boolean;
  [k: string]: any;
}) {
  const problem = value ? numInputProblem(value, rule) : null;
  return (
    <label className="block min-w-0">
      <span className="block text-[12px] text-ink-2 mb-1 leading-snug">{label}</span>
      <span className={`flex items-center gap-2 ${compact ? "h-11 px-3" : "h-12 px-3.5"} rounded-xl bg-canvas border ${problem ? "border-bad" : "border-line-2"} focus-within:ring-2 focus-within:ring-accent`}>
        <input
          {...p}
          dir="ltr"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full min-w-0 bg-transparent font-grotesk text-[17px] text-ink placeholder:text-ink-4 focus:outline-none"
        />
        {unit && <span className="shrink-0 text-[12px] text-ink-2">{unit}</span>}
      </span>
      {problem ? <span className="block mt-1 text-[11px] text-bad">{problem}</span> : hint ? <span className="block mt-1 text-[11px] text-ink-3">{hint}</span> : null}
    </label>
  );
}

export function TextField({ label, value, onChange, placeholder, dir, ...p }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; dir?: string; [k: string]: any }) {
  return (
    <label className="block min-w-0">
      <span className="block text-[12px] text-ink-2 mb-1">{label}</span>
      <input
        {...p}
        dir={dir || "auto"}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-12 px-3.5 rounded-xl bg-canvas border border-line-2 text-[15px] text-ink placeholder:text-ink-4 focus:outline-none focus:ring-2 focus:ring-accent"
      />
    </label>
  );
}

// a date (ISO, Latin digits) — empty stays empty, never «today» by surprise
export function DateField({ label, value, onChange, readOnly = false, ...p }: { label: string; value: string; onChange: (v: string) => void; readOnly?: boolean; [k: string]: any }) {
  return (
    <label className="block min-w-0">
      <span className="block text-[12px] text-ink-2 mb-1">{label}</span>
      <input {...p} type="date" dir="ltr" value={value || ""} readOnly={readOnly} onChange={(e) => !readOnly && onChange(e.target.value)} className="w-full h-12 px-3 rounded-xl bg-canvas border border-line-2 font-grotesk text-[15px] text-ink focus:outline-none focus:ring-2 focus:ring-accent" />
    </label>
  );
}

export function AreaField({ label, value, onChange, placeholder, rows = 3 }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; rows?: number }) {
  return (
    <label className="block">
      <span className="block text-[12px] text-ink-2 mb-1">{label}</span>
      <textarea
        dir="auto"
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-line-2 text-[15px] leading-relaxed text-ink placeholder:text-ink-4 focus:outline-none focus:ring-2 focus:ring-accent"
      />
    </label>
  );
}

// a few short options (≤ 3, ≤ 36 characters in all) read as one segmented control with a sliding pill; longer sets stay a
// scrollable row of chips. Both are buttons with aria-pressed, so tests and assistive tech see the same thing.
export const isSegmented = (items: [string, string][]) => items.length >= 2 && items.length <= 3 && items.reduce((n, [, l]) => n + l.length, 0) <= 36;

// `seg` keeps a short choice that is set on every row (a levelling reading's BS / IS / FS / CP) one tap away, even past 3 options
export function Pick<T extends string>({ label, items, value, onChange, seg = false }: { label?: string; items: [T, string][]; value: T; onChange: (v: T) => void; seg?: boolean }) {
  // a single option stays a plain button (a one-row menu would be a detour)
  if (seg || items.length === 1 || isSegmented(items)) {
    const i = Math.max(0, items.findIndex(([id]) => id === value));
    return (
      <div>
        {label && <span className="block text-[12px] text-ink-2 mb-1.5">{label}</span>}
        <div className="relative grid p-1 rounded-xl bg-surface border border-line-2" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }} data-seg>
          <span aria-hidden="true" className="seg-ind absolute top-1 bottom-1 rounded-lg bg-canvas border border-line shadow-card" style={{ width: `calc((100% - 8px) / ${items.length})`, insetInlineStart: 4, ["--i" as any]: i }} />
          {items.map(([id, l]) => (
            <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)} className={`seg-btn press relative z-[1] min-h-11 px-2 rounded-lg text-[13px] font-medium truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${value === id ? "text-ink" : "text-ink-2 hover:text-ink"}`}>{l}</button>
          ))}
        </div>
      </div>
    );
  }
  // more than three options (or long ones): a menu field — the chosen value stays visible, the list opens stacked
  // (design review 2026-12: a sideways chip row hid options off-screen, and sometimes the chosen one)
  return <MenuField label={label} title={label} options={items.map(([id, l]) => ({ id, label: l }))} value={value} onChange={onChange} />;
}

export function Check({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="checkbox" aria-checked={on} onClick={() => onChange(!on)}
      className={`press w-full min-h-12 flex items-center gap-3 px-3.5 rounded-xl border text-start text-[14px] ${on ? "bg-wash border-accent/40" : "bg-surface border-line-2"}`}>
      <span className={`grid place-items-center w-5 h-5 shrink-0 rounded-md border ${on ? "bg-accent border-accent text-on-accent" : "border-line-3"}`}>{on ? "✓" : ""}</span>
      <span className="min-w-0 flex-1 leading-snug">{label}</span>
    </button>
  );
}

// ---- layout ----
export function Card({ title, children, action, className = "" }: { title?: string; children: any; action?: any; className?: string }) {
  return (
    <section className={`p-4 rounded-2xl bg-surface border border-line ${className}`}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-2 mb-3">
          {title && <h2 className="text-[14px] font-medium">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export const Grid2 = ({ children }: { children: any }) => <div className="grid grid-cols-2 gap-2.5">{children}</div>;

export const Note = ({ children, tone = "quiet" }: { children: any; tone?: "quiet" | "warn" }) => (
  <p className={`text-[11.5px] leading-relaxed ${tone === "warn" ? "p-3 rounded-xl bg-warn/10 text-warn border border-warn/25" : "text-ink-3"}`}>{children}</p>
);

// «إعدادات متقدمة»: the parameters most documents never touch stay folded away; `changed` says how many of them differ from
// their defaults, so a folded card never hides the fact that the result depends on a tuned value
export function Advanced({ title = "إعدادات متقدمة", hint, changed = 0, defaultOpen = false, children, ...p }: {
  title?: string; hint?: string; changed?: number; defaultOpen?: boolean; children: ReactNode; [k: `data-${string}`]: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-2xl border border-line bg-surface" data-advanced={open ? "open" : "closed"} {...p}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="press w-full min-h-12 flex items-center gap-2.5 px-3.5 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-2xl"
      >
        <SlidersHorizontal size={16} className="shrink-0 text-ink-3" />
        <span className="min-w-0 flex-1">
          <span className="block text-[13.5px] font-medium leading-snug">{title}</span>
          {hint && <span className="block text-[11.5px] text-ink-3 leading-snug">{hint}</span>}
        </span>
        {changed > 0 && <span className="shrink-0 h-6 px-2 inline-flex items-center rounded-full bg-wash border border-accent/30 text-[11px] text-accent" data-advanced-changed><Num>{changed}</Num>&nbsp;معدّلة</span>}
        <ChevronDown size={16} className={`chev shrink-0 text-ink-3 ${open ? "is-open" : ""}`} />
      </button>
      {open && <div className="unfold px-3.5 pb-3.5 space-y-2.5">{children}</div>}
    </div>
  );
}

// ---- results ----
// a ring that fills to `value` (0…1, more than 1 shows full in the «bad» colour): utilisation, progress — once, on arrival
export function ScoreRing({ value, size = 64, tone }: { value: number; size?: number; tone?: "accent" | "good" | "warn" | "bad" }) {
  const r = (size - 8) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
  const t = tone || (value > 1 ? "bad" : value > 0.9 ? "warn" : "good");
  const colour = t === "bad" ? "text-bad" : t === "warn" ? "text-warn" : t === "good" ? "text-good" : "text-accent";
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" className={`shrink-0 -rotate-90 ${colour}`} data-score-ring={Math.round(value * 100)}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeOpacity=".15" strokeWidth="6" />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" className="ring-arc ring-in"
        style={{ strokeDasharray: c, strokeDashoffset: c * (1 - v), ["--ring-c" as any]: c }} />
    </svg>
  );
}

// `ring`: a fraction shown as a ScoreRing — utilisation colours itself (≤ 0.9 good · ≤ 1 warn · > 1 bad); `ringTone` fixes the
// colour when the fraction is progress, not a limit (the certificate's share of the contract)
export function ResultHero({ label, value, unit, sub, tone = "accent", ring, ringTone }: { label: string; value: string; unit?: string; sub?: string; tone?: "accent" | "good" | "bad"; ring?: number | null; ringTone?: "accent" }) {
  const box = tone === "bad" ? "border-bad/40 bg-bad/5" : tone === "good" ? "border-good/40 bg-good/5" : "border-accent/25 bg-wash";
  return (
    <div className={`p-4 rounded-2xl border ${box} flex items-center gap-4`} data-tool-result="hero">
      <div className="min-w-0 flex-1">
        <p className="text-[12px] text-ink-2">{label}</p>
        <p className="mt-1 leading-none"><Num className="text-[34px] font-semibold"><RollNumber value={value} /></Num>{unit && <span className="ms-1.5 text-[13px] text-ink-2">{unit}</span>}</p>
        {sub && <p className="mt-2 text-[12px] text-ink-2 leading-snug">{sub}</p>}
      </div>
      {ring != null && <ScoreRing value={ring} tone={ringTone} />}
    </div>
  );
}

export function Rows({ rows }: { rows: [string, string, string?][] }) {
  return (
    <ul className="space-y-1.5 text-[13px]">
      {rows.map(([k, v, u], i) => (
        <li key={k + i} className="flex items-baseline justify-between gap-3 text-ink-2">
          <span className="min-w-0">{k}</span>
          <span className="shrink-0"><Num className="text-ink font-medium">{v}</Num>{u ? <span className="ms-1 text-[11px]">{u}</span> : null}</span>
        </li>
      ))}
    </ul>
  );
}

// `unverified`: the limit is a transcribed / [L] value — a pass reads «ضمن الحد ⚑», never «مطابق»; `level: "warn"`: printed, never blocks
export type CheckLine = { label: string; value: string; limit: string; ok: boolean | null; clause?: string; unverified?: boolean; level?: "error" | "warn" };

const checkWord = (c: CheckLine) => (c.ok === false ? (c.level === "warn" ? "تنبيه ⚠" : "غير مطابق ✗") : c.ok ? (c.unverified ? "ضمن الحد ⚑" : "مطابق ✓") : "—");

export function Checks({ items }: { items: CheckLine[] }) {
  return (
    <ul className="space-y-2">
      {items.map((c, i) => (
        <li key={i} data-check={c.ok === false ? (c.level === "warn" ? "warn" : "fail") : c.ok ? (c.unverified ? "flag" : "ok") : "na"} className={`p-3 rounded-xl border text-[12.5px] ${c.ok === false ? (c.level === "warn" ? "border-warn/40 bg-warn/5" : "border-bad/40 bg-bad/5") : c.ok ? "border-line bg-surface" : "border-line-2 bg-canvas"}`}>
          <div className="flex items-start justify-between gap-2">
            <span className="min-w-0 leading-snug">{c.label}</span>
            <span className={`shrink-0 inline-flex items-center gap-1 text-[12px] font-medium ${c.ok === false ? (c.level === "warn" ? "text-warn" : "text-bad") : c.ok ? (c.unverified ? "text-warn" : "text-good") : "text-ink-3"}`}>
              {c.ok && !c.unverified && <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" className="tick"><path d="M3 8.5l3.2 3.2L13 4.8" pathLength={1} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>}
              {checkWord(c).replace(" ✓", "")}
            </span>
          </div>
          <div className="mt-1 flex flex-wrap gap-x-3 text-ink-3 text-[11.5px]">
            <span><Num>{c.value}</Num></span>
            <span>الحد: <Num>{c.limit}</Num></span>
            {c.clause && <span>{c.clause}</span>}
          </div>
        </li>
      ))}
    </ul>
  );
}

// «طريقة الحساب»: the working, step by step
export function Working({ steps }: { steps: TraceStep[] }) {
  const [open, setOpen] = useState(false);
  if (!steps.length) return null;
  return (
    <div>
      <button type="button" onClick={() => setOpen(!open)} className="press inline-flex items-center gap-1 min-h-10 text-[12.5px] text-accent">
        طريقة الحساب <ChevronDown size={15} className={`chev ${open ? "is-open" : ""}`} />
      </button>
      {open && (
        <ol className="unfold mt-1 space-y-1.5 text-[12px] text-ink-2">
          {steps.map((s, i) => (
            <li key={i} className="p-2.5 rounded-lg bg-canvas border border-line">
              <span className="block text-ink">{s.label}</span>
              <bdi dir="ltr" className="block font-grotesk text-[12px]">{s.expr} = {s.value}</bdi>
              {s.clause && <span className="block text-[11px] text-ink-3">{s.clause}</span>}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

// ---- repeating rows (elements, bars, readings, workers…) as cards ----
// a row moved to another place in its list (out-of-range moves change nothing)
export function moveRow<R>(rows: R[], from: number, to: number): R[] {
  if (from === to || from < 0 || to < 0 || from >= rows.length || to >= rows.length) return rows;
  const next = rows.slice();
  const [x] = next.splice(from, 1);
  next.splice(to, 0, x);
  return next;
}

// Add · duplicate · delete · reorder: the open card carries «أعلى / أسفل», so a BOQ or a take-off prints in the order the
// engineer wants without retyping a line (the header keeps its two 44 px actions on a 360 px phone).
export function RowCards<R>({ rows, onChange, blank, render, summary, addLabel = "أضف بندًا", max = 400, reorder = true }: {
  rows: R[]; onChange: (rows: R[]) => void; blank: () => R; render: (r: R, set: (r: R) => void, i: number) => ReactNode;
  summary: (r: R, i: number) => string; addLabel?: string; max?: number; reorder?: boolean;
}) {
  const [open, setOpen] = useState<number>(rows.length ? rows.length - 1 : -1);
  const set = (i: number, r: R) => onChange(rows.map((x, j) => (j === i ? r : x)));
  const move = (i: number, to: number) => {
    onChange(moveRow(rows, i, to));
    setOpen(to);
  };
  const moveBtn = "press grid place-items-center w-11 h-11 rounded-xl border border-line-2 bg-canvas text-ink-2 disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";
  return (
    <div className="space-y-2">
      {rows.map((r, i) => (
        <div key={i} data-row={i} className={`rounded-2xl border ${open === i ? "border-accent/40 bg-surface" : "border-line bg-surface"}`}>
          <div className="flex items-center gap-1 ps-3.5 pe-1">
            <button type="button" onClick={() => setOpen(open === i ? -1 : i)} className="min-w-0 flex-1 min-h-12 text-start text-[13.5px] leading-snug">
              <span className="text-ink-3 me-1.5 font-grotesk">{i + 1}</span>{summary(r, i)}
            </button>
            <button type="button" aria-label="تكرار" onClick={() => { onChange([...rows.slice(0, i + 1), structuredClone(r), ...rows.slice(i + 1)]); setOpen(i + 1); }} className="press grid place-items-center w-11 h-11 text-ink-3"><Copy size={16} /></button>
            <button type="button" aria-label="حذف" onClick={() => { onChange(rows.filter((_, j) => j !== i)); setOpen(-1); }} className="press grid place-items-center w-11 h-11 text-ink-3 hover:text-bad"><Trash2 size={16} /></button>
          </div>
          {open === i && (
            <div className="unfold px-3.5 pb-3.5 space-y-2.5">
              {render(r, (x) => set(i, x), i)}
              {reorder && rows.length > 1 && (
                <div className="flex items-center gap-1.5 pt-0.5" data-row-move>
                  <span className="me-auto text-[11.5px] text-ink-3">ترتيب البند في القائمة</span>
                  <button type="button" data-row-up aria-label="تحريك لأعلى" disabled={i === 0} onClick={() => move(i, i - 1)} className={moveBtn}><ArrowUp size={16} /></button>
                  <button type="button" data-row-down aria-label="تحريك لأسفل" disabled={i === rows.length - 1} onClick={() => move(i, i + 1)} className={moveBtn}><ArrowDown size={16} /></button>
                </div>
              )}
            </div>
          )}
        </div>
      ))}
      {rows.length < max && (
        <button type="button" onClick={() => { onChange([...rows, blank()]); setOpen(rows.length); }} className="press w-full min-h-12 inline-flex items-center justify-center gap-2 rounded-2xl border border-dashed border-line-3 text-[13.5px] text-accent">
          <Plus size={17} /> {addLabel}
        </button>
      )}
    </div>
  );
}

// ---- the export bar (bottom of a document screen) ----
// The export triad: the A4 PDF is the wide primary action; preview, the editable Word copy, the live Excel workbook and the
// share summary are 48 px icon buttons with a caption under the icon — five controls in one row on a 360 px phone.
function BarIcon({ label, caption, onClick, busy, children, ...p }: { label: string; caption: string; onClick: () => void; busy?: string | null; children: any; [k: string]: any }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={!!busy}
      className="press shrink-0 w-12 min-h-12 flex flex-col items-center justify-center gap-0.5 rounded-xl bg-surface border border-line-2 text-ink-2 disabled:opacity-50"
      {...p}
    >
      {children}
      <span className="text-[10px] leading-none">{caption}</span>
    </button>
  );
}

export function ExportBar({
  busy,
  onPreview,
  onPdf,
  onDocx,
  onXlsx,
  onShare,
  note,
}: {
  busy?: string | null;
  onPreview: () => void;
  onPdf: () => void;
  onDocx?: () => void;
  onXlsx?: () => void;
  onShare?: () => void;
  note?: string;
}) {
  return (
    <div className="foot sticky bottom-[var(--tabbar-space)] z-[6] mt-auto -mx-4 px-4 pt-2.5 pb-[max(0.75rem,var(--sab))] bg-canvas/[.97] border-t border-line">
      {note && <p className="mb-2 text-[11px] text-ink-3 text-center">{note}</p>}
      <div className="flex gap-2">
        <BarIcon label="معاينة" caption="معاينة" onClick={onPreview} busy={busy} data-tool-preview>
          <Eye size={17} />
        </BarIcon>
        <button
          type="button"
          data-tool-export
          onClick={onPdf}
          disabled={!!busy}
          className="press flex-1 min-w-0 min-h-12 inline-flex items-center justify-center gap-1.5 rounded-xl btn-primary text-[14px] font-medium"
        >
          <FileDown size={17} className="shrink-0" /> <span className="truncate">{busy || "تقرير PDF"}</span>
        </button>
        {onDocx && (
          <BarIcon label="ملف Word قابل للتعديل" caption="Word" onClick={onDocx} busy={busy} data-tool-docx>
            <FileText size={17} />
          </BarIcon>
        )}
        {onXlsx && (
          <BarIcon label="ملف Excel بمعادلات حية" caption="Excel" onClick={onXlsx} busy={busy} data-tool-xlsx>
            <FileSpreadsheet size={17} />
          </BarIcon>
        )}
        {onShare && (
          <BarIcon label="مشاركة الملخص" caption="مشاركة" onClick={onShare} busy={busy}>
            <Share2 size={17} />
          </BarIcon>
        )}
      </div>
    </div>
  );
}

// dialogs leave the pushed screen (a transformed layer would trap position: fixed under the header) for the app's root,
// which carries the accent colours and the language's direction (ui/portal.ts)
const onBody = (node: any) => {
  const host = portalHost();
  return host ? createPortal(node, host) : node;
};

// ---- the preview: the PDF's own pages, drawn for the screen (only the visible page and its neighbours exist) ----
export function DocPreview({ pages, onClose, draw }: { pages: DrawPage[]; onClose: () => void; draw: (c: HTMLCanvasElement, p: DrawPage, pxPerMm: number) => void }) {
  const [i, setI] = useState(0);
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c || !pages[i]) return;
    const p = pages[i];
    const wMm = p.orientation === "landscape" ? 297 : 210;
    const cssW = Math.min(window.innerWidth - 24, 820);
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const s = (cssW * dpr) / wMm;
    draw(c, p, s);
    c.style.width = `${cssW}px`;
    return () => {
      c.width = c.height = 0;
    };
  }, [i, pages]);
  return onBody(
    <div role="dialog" aria-modal="true" aria-label="معاينة التقرير" className="fixed inset-0 z-[60] flex flex-col bg-[#3a3a3e]">
      <div className="pt-[var(--sat)] flex items-center gap-2 px-2 h-14 text-white">
        <button type="button" aria-label="إغلاق" onClick={onClose} className="press grid place-items-center w-11 h-11"><X size={22} /></button>
        <span className="flex-1 text-center text-[13px]"><Num>{i + 1} / {pages.length}</Num></span>
        <span className="w-11" />
      </div>
      <div className="flex-1 overflow-auto px-3 pb-3 grid place-items-start justify-center">
        <canvas ref={ref} className="bg-white shadow-xl rounded-sm" />
      </div>
      <div className="pb-[max(0.75rem,var(--sab))] px-3 flex gap-2">
        <button type="button" disabled={i === 0} onClick={() => setI(i - 1)} className="press flex-1 min-h-12 rounded-xl bg-white/10 text-white text-[13.5px] disabled:opacity-40">السابقة</button>
        <button type="button" disabled={i >= pages.length - 1} onClick={() => setI(i + 1)} className="press flex-1 min-h-12 rounded-xl bg-white/10 text-white text-[13.5px] disabled:opacity-40">التالية</button>
      </div>
    </div>,
  );
}

// ---- confirm (destructive actions always ask first) ----
export function ConfirmDialog({ title, body, yes, onYes, onNo }: { title: string; body: string; yes: string; onYes: () => void; onNo: () => void }) {
  return onBody(
    <div role="alertdialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-[60] grid place-items-end sm:place-items-center bg-black/40 p-3">
      <div className="w-full max-w-sm p-5 rounded-2xl bg-elevated border border-line shadow-xl pb-[max(1.25rem,var(--sab))]">
        <h2 className="text-[16px] font-medium">{title}</h2>
        <p className="mt-1.5 text-[13px] text-ink-2 leading-relaxed">{body}</p>
        <div className="mt-4 flex gap-2">
          <button type="button" onClick={onNo} className="press flex-1 min-h-12 rounded-xl bg-surface border border-line-2 text-[14px]">إلغاء</button>
          <button type="button" onClick={onYes} className="press flex-1 min-h-12 rounded-xl bg-bad text-white text-[14px] font-medium">{yes}</button>
        </div>
      </div>
    </div>,
  );
}
