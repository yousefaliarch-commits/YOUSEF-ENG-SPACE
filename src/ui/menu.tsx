// =====================================================================
//  القائمة المنبثقة — one way to choose, everywhere (docs/DESIGN-REVIEW.md → Menus; canvas page «Menus»).
//  A choice is a button that says what is chosen; a tap opens a stacked list:
//  · phones: a bottom sheet (thumb reach, 52 px rows a gloved finger can hit); desktop (≥ 1024 px, fine pointer): a popover
//    anchored to the button, at least as wide as it, opening below (or above when there is no room).
//  · single choice closes on the pick (tapping the chosen row again clears a clearable filter); several choices keep it
//    open with «مسح» and «عرض النتائج» at the foot. «الكل» is never a row: with nothing chosen the button says the filter's name.
//  · more than 8 options → a search box (Arabic normalised: أ إ آ → ا, ة → ه, ى → ي); options may carry a group heading,
//    a count, a hint and an icon.
//  Three faces share the list: MenuButton (a filter in a filter bar), MenuField (a form / document field, replaces <select>
//  and Pick with more than 3 options) and TitleMenu (a screen title that switches sections).
//  Motion: transform / opacity only, never a shadow; «تقليل الحركة» → opacity only (app.css .menu-*). No backdrop blur.
// =====================================================================
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Search, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { normalise } from "../tools/doc-search";
import { portalHost } from "./portal";
import { Primary } from "./primitives";

export type MenuOption<T extends string = string> = {
  id: T;
  label: string;
  hint?: string;
  count?: number | string;
  group?: string;
  icon?: LucideIcon;
  disabled?: boolean;
};

type Value<T extends string> = T | null | T[];

// ---------------------------------------------------------------------
//  Pure helpers (tests/menu.test.ts)
// ---------------------------------------------------------------------
export const SEARCH_FROM = 8;

export const selectedIds = <T extends string>(v: Value<T>): T[] => (v == null ? [] : Array.isArray(v) ? v : [v]);

// what the button says: nothing chosen → the filter's name; one → «الاسم: القيمة» (or the value alone); several → the name
// (the count is drawn beside it)
export function triggerText<T extends string>(label: string, options: MenuOption<T>[], v: Value<T>, valueOnly = false): string {
  const ids = selectedIds(v);
  if (ids.length !== 1) return label;
  const o = options.find((x) => x.id === ids[0]);
  if (!o) return label;
  return valueOnly || !label ? o.label : `${label}: ${o.label}`;
}

export function filterOptions<T extends string>(options: MenuOption<T>[], q: string): MenuOption<T>[] {
  const words = normalise(q).split(/\s+/).filter(Boolean);
  if (!words.length) return options;
  return options.filter((o) => {
    const hay = normalise(`${o.label} ${o.hint || ""} ${o.group || ""}`);
    return words.every((w) => hay.includes(w));
  });
}

// consecutive options of one group share a heading; a list without groups is one unnamed section
export function sections<T extends string>(options: MenuOption<T>[]): { group: string | null; items: MenuOption<T>[] }[] {
  const out: { group: string | null; items: MenuOption<T>[] }[] = [];
  for (const o of options) {
    const g = o.group || null;
    const last = out[out.length - 1];
    if (last && last.group === g) last.items.push(o);
    else out.push({ group: g, items: [o] });
  }
  return out;
}

export function toggled<T extends string>(v: Value<T>, id: T, multi: boolean, clearable: boolean): Value<T> {
  const ids = selectedIds(v);
  if (multi) return ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
  if (ids[0] === id) return clearable ? null : id;
  return id;
}

// ↑ ↓ Home End move between enabled rows and wrap
export function nextIndex(key: string, i: number, n: number): number {
  if (n <= 0) return -1;
  if (key === "Home") return 0;
  if (key === "End") return n - 1;
  if (key === "ArrowDown") return i < 0 ? 0 : (i + 1) % n;
  if (key === "ArrowUp") return i < 0 ? n - 1 : (i - 1 + n) % n;
  return i;
}

// ---------------------------------------------------------------------
//  Where the list opens
// ---------------------------------------------------------------------
const wide = () => {
  try {
    return matchMedia("(min-width: 1024px) and (pointer: fine)").matches;
  } catch {
    return false;
  }
};

type Anchor = { top: number; bottom: number; left: number; right: number; width: number };

function useAnchor(el: HTMLElement | null, open: boolean): Anchor | null {
  const [a, setA] = useState<Anchor | null>(null);
  useLayoutEffect(() => {
    if (!open || !el) return;
    const read = () => {
      const r = el.getBoundingClientRect();
      setA({ top: r.top, bottom: r.bottom, left: r.left, right: r.right, width: r.width });
    };
    read();
    window.addEventListener("resize", read);
    window.addEventListener("scroll", read, true);
    return () => {
      window.removeEventListener("resize", read);
      window.removeEventListener("scroll", read, true);
    };
  }, [el, open]);
  return a;
}

// ---------------------------------------------------------------------
//  The list (shared by the sheet and the popover)
// ---------------------------------------------------------------------
type ListProps<T extends string> = {
  title: string;
  options: MenuOption<T>[];
  value: Value<T>;
  multi: boolean;
  clearable: boolean;
  onChange: (v: Value<T>) => void;
  onClose: (restore?: boolean) => void;
  popover: boolean;
};

function MenuList<T extends string>({ title, options, value, multi, clearable, onChange, onClose, popover }: ListProps<T>) {
  const [q, setQ] = useState("");
  const searchable = options.length > SEARCH_FROM;
  const shown = useMemo(() => filterOptions(options, q), [options, q]);
  const enabled = shown.filter((o) => !o.disabled);
  const ids = selectedIds(value);
  const listId = useId();
  const box = useRef<HTMLDivElement | null>(null);
  const search = useRef<HTMLInputElement | null>(null);

  // the chosen row takes focus when the list opens; on a desktop the search box comes next (on a phone it would raise the
  // keyboard over the list — the member taps it when they want it), then the first row
  useEffect(() => {
    const root = box.current;
    if (!root) return;
    const first = root.querySelector<HTMLElement>('[role="option"][aria-selected="true"]') || (searchable && popover ? search.current : null) || root.querySelector<HTMLElement>('[role="option"]');
    try {
      first?.focus({ preventScroll: false });
    } catch {
      /* focus is a nicety */
    }
  }, []);

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose(true);
      return;
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    const rows = Array.from(box.current?.querySelectorAll<HTMLElement>('[role="option"]:not([aria-disabled="true"])') || []);
    const at = rows.indexOf(document.activeElement as HTMLElement);
    const to = nextIndex(e.key, at, rows.length);
    if (to >= 0) {
      e.preventDefault();
      rows[to].focus();
    }
  };

  const pick = (o: MenuOption<T>) => {
    if (o.disabled) return;
    onChange(toggled(value, o.id, multi, clearable));
    if (!multi) onClose(true);
  };

  const rowH = popover ? "min-h-10 px-2.5 rounded-lg" : "min-h-[52px] px-1 border-b border-line";
  return (
    <div ref={box} onKeyDown={onKey} className="flex flex-col min-h-0">
      {searchable && (
        <div className={popover ? "p-1.5 pb-1" : "px-5 pb-2"}>
          <label className="menu-search flex items-center gap-2 h-11 px-3 rounded-xl bg-canvas border border-line-2 focus-within:ring-2 focus-within:ring-accent">
            <Search size={16} className="text-ink-3 shrink-0" aria-hidden="true" />
            <span className="sr-only">ابحث</span>
            <input ref={search} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث" aria-controls={listId} dir="auto" className="flex-1 min-w-0 bg-transparent text-[15px] focus:outline-none" />
          </label>
        </div>
      )}
      <div id={listId} role="listbox" aria-label={title} aria-multiselectable={multi || undefined} className={`overflow-y-auto overscroll-contain no-scrollbar ${popover ? "px-1.5 pb-1.5 max-h-[min(360px,60vh)]" : "px-5 pb-3"}`}>
        {sections(shown).map((s, si) => (
          <div key={`${s.group || ""}-${si}`} role="group" aria-label={s.group || undefined}>
            {s.group && <div className={`text-[13px] font-medium text-ink-2 ${popover ? "px-2.5 pt-2.5 pb-1" : "pt-3.5 pb-1"}`}>{s.group}</div>}
            {s.items.map((o) => {
              const on = ids.includes(o.id);
              const Icon = o.icon;
              return (
                <button key={o.id} type="button" role="option" aria-selected={on} aria-disabled={o.disabled || undefined} onClick={() => pick(o)}
                  className={`menu-row w-full flex items-center gap-3 text-start text-[15px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent ${rowH} ${on ? "text-accent font-medium" : "text-ink"} ${on && popover ? "bg-wash" : ""} ${o.disabled ? "opacity-50" : ""}`}>
                  <span aria-hidden="true" className={`menu-mark shrink-0 grid place-items-center w-[22px] h-[22px] border-2 ${multi ? "rounded-md" : "rounded-full"} ${on ? "bg-solid border-solid text-white" : "border-ink-3"}`}>
                    {on && <Check size={14} strokeWidth={3} />}
                  </span>
                  {Icon && <Icon size={18} className="shrink-0 text-ink-2" aria-hidden="true" />}
                  <span className="flex-1 min-w-0">
                    <span className="block leading-snug">{o.label}</span>
                    {o.hint && <span className="block text-[13px] text-ink-2 leading-snug">{o.hint}</span>}
                  </span>
                  {o.count != null && <bdi dir="ltr" className="shrink-0 text-[14px] text-ink-2 tabular-nums">{o.count}</bdi>}
                </button>
              );
            })}
          </div>
        ))}
        {!enabled.length && <p className="py-6 text-center text-[14px] text-ink-2">لا نتائج</p>}
      </div>
      {multi && (
        <div className={`flex gap-2 border-t border-line ${popover ? "p-2" : "px-5 pt-3 pb-[max(1rem,var(--sab))]"}`}>
          <button type="button" onClick={() => onChange([])} disabled={!ids.length} className="press min-h-11 px-4 rounded-xl border border-line-2 bg-surface text-[15px] disabled:opacity-50">مسح</button>
          <Primary onClick={() => onClose(true)} className="flex-1 min-h-11">عرض النتائج</Primary>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------
//  The surfaces
// ---------------------------------------------------------------------
type SurfaceProps<T extends string> = Omit<ListProps<T>, "popover"> & { anchorEl: HTMLElement | null; clearLabel?: string };

function MenuSurface<T extends string>(p: SurfaceProps<T>) {
  const popover = wide();
  const a = useAnchor(p.anchorEl, popover);
  const [leaving, setLeaving] = useState(false);
  const ids = selectedIds(p.value);
  const close = (restore?: boolean) => {
    if (leaving) return;
    setLeaving(true);
    let quiet = false;
    try {
      quiet = matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch {
      quiet = false;
    }
    window.setTimeout(() => {
      p.onClose(restore);
    }, quiet ? 0 : popover ? 120 : 220);
  };
  const host = portalHost();
  const clear = !p.multi && p.clearable && ids.length > 0 && (
    <button type="button" onClick={() => { p.onChange(null); close(true); }} className="press min-h-11 px-3 rounded-xl text-[14px] font-medium text-accent">{p.clearLabel || "مسح"}</button>
  );

  let node: ReactNode;
  if (popover && a) {
    const vh = window.innerHeight;
    const below = vh - a.bottom - 12;
    const up = below < 260 && a.top > below;
    const rtl = (p.anchorEl?.closest("[dir]")?.getAttribute("dir") || document.documentElement.dir) === "rtl";
    const style: CSSProperties = {
      position: "fixed",
      minWidth: Math.max(240, a.width),
      maxWidth: 380,
      ...(up ? { bottom: vh - a.top + 6 } : { top: a.bottom + 6 }),
      ...(rtl ? { right: Math.max(8, window.innerWidth - a.right) } : { left: Math.max(8, a.left) }),
    };
    node = (
      <div className="menu-host fixed inset-0 z-[70]" onMouseDown={(e) => { if (e.target === e.currentTarget) close(true); }}>
        <div role="dialog" aria-label={p.title} style={style} className={`menu-pop ${up ? "menu-pop-up" : ""} ${leaving ? "menu-out" : ""} flex flex-col rounded-2xl bg-elevated border border-line-2 shadow-float overflow-hidden`}>
          {clear && <div className="flex justify-end px-1.5 pt-1">{clear}</div>}
          <MenuList {...p} onClose={close} popover />
        </div>
      </div>
    );
  } else {
    node = (
      <div className="menu-host fixed inset-0 z-[70] flex flex-col justify-end" role="dialog" aria-modal="true" aria-label={p.title}>
        <button type="button" aria-label="إغلاق" onClick={() => close(true)} className={`menu-scrim absolute inset-0 bg-scrim/55 ${leaving ? "menu-out" : ""}`} />
        <div className={`menu-sheet ${leaving ? "menu-sheet-out" : ""} relative flex flex-col max-h-[78%] rounded-t-[26px] bg-elevated border-t border-line-2 shadow-float`}>
          <span aria-hidden="true" className="block mx-auto mt-2.5 mb-1 w-9 h-1 rounded-full bg-track" />
          <div className="flex items-center justify-between gap-2 ps-5 pe-2 pb-2">
            <h3 className="text-[18px] font-medium leading-snug">{p.title}</h3>
            <div className="flex items-center">
              {clear}
              <button type="button" aria-label="إغلاق" onClick={() => close(true)} className="press w-11 h-11 grid place-items-center rounded-full text-ink-2"><X size={20} /></button>
            </div>
          </div>
          <MenuList {...p} onClose={close} popover={false} />
        </div>
      </div>
    );
  }
  return host ? createPortal(node, host) : <>{node}</>;
}

// one hook for the three faces: open state, the trigger element, focus back on the trigger when the list closes
function useMenu() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const close = (restore?: boolean) => {
    setOpen(false);
    if (restore) window.setTimeout(() => trigger.current?.focus(), 0);
  };
  return { open, setOpen, trigger, close };
}

// ---------------------------------------------------------------------
//  1 · MenuButton — a filter in a filter bar (44 px pill)
// ---------------------------------------------------------------------
export function MenuButton<T extends string>({
  label, options, value, onChange, multi = false, clearable = true, title, icon: Icon, valueOnly = false,
}: {
  label: string;
  options: MenuOption<T>[];
  value: Value<T>;
  onChange: (v: Value<T>) => void;
  multi?: boolean;
  clearable?: boolean;
  title?: string;
  icon?: LucideIcon;
  valueOnly?: boolean;
}) {
  const m = useMenu();
  const ids = selectedIds(value);
  const active = ids.length > 0;
  return (
    <>
      <button ref={m.trigger} type="button" aria-haspopup="listbox" aria-expanded={m.open} data-active={active} onClick={() => m.setOpen(true)}
        className={`menu-trg hit44 shrink-0 inline-flex items-center gap-1.5 h-11 px-3.5 rounded-full border text-[14px] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${active ? "bg-wash border-accent/40 text-accent font-medium" : "bg-surface border-line-2 text-ink"}`}>
        {Icon && <Icon size={16} aria-hidden="true" />}
        <span>{triggerText(label, options, value, valueOnly)}</span>
        {ids.length > 1 && <bdi dir="ltr" className="min-w-5 h-5 px-1.5 grid place-items-center rounded-full bg-solid text-white text-[12px] tabular-nums">{ids.length}</bdi>}
        <ChevronDown size={16} aria-hidden="true" className={`menu-chev shrink-0 ${m.open ? "rotate-180" : ""}`} />
      </button>
      {m.open && <MenuSurface title={title || label} options={options} value={value} multi={multi} clearable={clearable} onChange={onChange} onClose={m.close} anchorEl={m.trigger.current} />}
    </>
  );
}

// ---------------------------------------------------------------------
//  2 · MenuField — a field in a form or a document (52 px, inset like every field that holds a value)
// ---------------------------------------------------------------------
export function MenuField<T extends string>({
  label, options, value, onChange, placeholder, title, invalid = false, help, disabled = false,
}: {
  label?: string;
  options: MenuOption<T>[];
  value: T | null;
  onChange: (v: T) => void;
  placeholder?: string;
  title?: string;
  invalid?: boolean;
  help?: string;
  disabled?: boolean;
}) {
  const m = useMenu();
  const id = useId();
  const o = options.find((x) => x.id === value);
  const Icon = o?.icon;
  return (
    <div>
      {label && <label htmlFor={id} className="block text-[12px] text-ink-2 mb-1.5">{label}</label>}
      <button id={id} ref={m.trigger} type="button" aria-haspopup="listbox" aria-expanded={m.open} aria-invalid={invalid || undefined} disabled={disabled} onClick={() => m.setOpen(true)}
        className={`menu-field w-full min-h-[52px] flex items-center gap-2.5 px-3.5 rounded-xl bg-canvas border text-start disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${invalid ? "border-bad" : "border-line-2"}`}>
        {Icon && <Icon size={18} className="shrink-0 text-accent" aria-hidden="true" />}
        <span className="flex-1 min-w-0">
          <span className={`block truncate text-[15px] ${o ? "text-ink" : "text-ink-3"}`}>{o ? o.label : placeholder || "اختر"}</span>
          {o?.hint && <span className="block truncate text-[12.5px] text-ink-2">{o.hint}</span>}
        </span>
        <ChevronDown size={18} aria-hidden="true" className={`menu-chev shrink-0 text-ink-2 ${m.open ? "rotate-180" : ""}`} />
      </button>
      {help && <p className={`mt-1 text-[12.5px] ${invalid ? "text-bad" : "text-ink-2"}`}>{help}</p>}
      {m.open && (
        <MenuSurface title={title || label || ""} options={options} value={value} multi={false} clearable={false}
          onChange={(v) => { if (typeof v === "string") onChange(v); }} onClose={m.close} anchorEl={m.trigger.current} />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------
//  3 · TitleMenu — a screen title that switches its sections (four or more)
// ---------------------------------------------------------------------
export function TitleMenu<T extends string>({ options, value, onChange, title }: { options: MenuOption<T>[]; value: T; onChange: (v: T) => void; title: string }) {
  const m = useMenu();
  const o = options.find((x) => x.id === value);
  return (
    <>
      <button ref={m.trigger} type="button" aria-haspopup="listbox" aria-expanded={m.open} onClick={() => m.setOpen(true)}
        className="menu-title inline-flex items-center gap-1.5 min-h-11 -ms-1 ps-1 pe-2 rounded-xl text-[24px] font-semibold leading-tight text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
        <span>{o ? o.label : title}</span>
        <ChevronDown size={22} strokeWidth={2.25} aria-hidden="true" className={`menu-chev shrink-0 ${m.open ? "rotate-180" : ""}`} />
      </button>
      {m.open && (
        <MenuSurface title={title} options={options} value={value} multi={false} clearable={false}
          onChange={(v) => { if (typeof v === "string") onChange(v); }} onClose={m.close} anchorEl={m.trigger.current} />
      )}
    </>
  );
}

// ---------------------------------------------------------------------
//  FilterBar — one scrolling row of MenuButtons, a fade at its end when more are off-screen
// ---------------------------------------------------------------------
export function FilterBar({ children, label = "الفلاتر" }: { children: ReactNode; label?: string }) {
  return (
    <div role="toolbar" aria-label={label} className="filter-bar -mx-4 px-4 flex gap-2 overflow-x-auto no-scrollbar">
      {children}
    </div>
  );
}
