import {
  BUILD_NOTES,
  DEFAULT_STRUCTURE_ID,
  DEFAULT_SUN_VALUE,
  STRUCTURE_IDS,
} from '../config/builds.ts';
import type { CameraFocusId, StructureId } from '../config/builds.ts';

export interface HudCallbacks {
  readonly onSelectStructure: (id: StructureId) => void;
  readonly onSelectFocus: (focus: CameraFocusId) => void;
  readonly onSunChange: (sunValue: number) => void;
  readonly onMistToggle: (enabled: boolean) => void;
  readonly onZoomStep: (factor: number) => void;
  readonly onResetView: () => void;
}

export class HudController {
  private readonly statusBanner: HTMLElement;
  private readonly statusMessage: HTMLElement;
  private readonly btnNotes: HTMLButtonElement;
  private readonly btnCloseNotes: HTMLButtonElement;
  private readonly notesDrawer: HTMLElement;
  private readonly noteTitle: HTMLElement;
  private readonly noteSite: HTMLElement;
  private readonly noteBody: HTMLElement;
  private readonly sunSlider: HTMLInputElement;
  private readonly btnMist: HTMLButtonElement;
  private readonly btnZoomIn: HTMLButtonElement;
  private readonly btnZoomOut: HTMLButtonElement;
  private readonly btnReset: HTMLButtonElement;

  private readonly sunPresetButtons: HTMLButtonElement[];
  private readonly focusChipButtons: HTMLButtonElement[];
  private readonly tabButtons: HTMLButtonElement[];

  private notesOpen = false;
  private mistEnabled = true;

  public constructor(callbacks: HudCallbacks) {
    this.statusBanner = this.requireElement<HTMLElement>('status-banner');
    this.statusMessage = this.requireElement<HTMLElement>('status-message');
    this.btnNotes = this.requireElement<HTMLButtonElement>('btn-notes');
    this.btnCloseNotes = this.requireElement<HTMLButtonElement>('btn-close-notes');
    this.notesDrawer = this.requireElement<HTMLElement>('notes-drawer');
    this.noteTitle = this.requireElement<HTMLElement>('note-title');
    this.noteSite = this.requireElement<HTMLElement>('note-site');
    this.noteBody = this.requireElement<HTMLElement>('note-body');
    this.sunSlider = this.requireElement<HTMLInputElement>('sun-slider');
    this.btnMist = this.requireElement<HTMLButtonElement>('btn-mist');
    this.btnZoomIn = this.requireElement<HTMLButtonElement>('btn-zoom-in');
    this.btnZoomOut = this.requireElement<HTMLButtonElement>('btn-zoom-out');
    this.btnReset = this.requireElement<HTMLButtonElement>('btn-reset');

    this.sunPresetButtons = Array.from(
      document.querySelectorAll<HTMLButtonElement>('.sun-preset'),
    );
    this.focusChipButtons = Array.from(
      document.querySelectorAll<HTMLButtonElement>('.focus-chip'),
    );
    this.tabButtons = Array.from(
      document.querySelectorAll<HTMLButtonElement>('.tab-btn'),
    );

    this.btnNotes.addEventListener('click', () => {
      this.setNotesOpen(!this.notesOpen);
    });

    this.btnCloseNotes.addEventListener('click', () => {
      this.setNotesOpen(false);
    });

    this.sunSlider.addEventListener('input', (e) => {
      const target = e.currentTarget as HTMLInputElement;
      callbacks.onSunChange(parseFloat(target.value));
    });

    for (const btn of this.sunPresetButtons) {
      btn.addEventListener('click', () => {
        const raw = btn.dataset.sun;
        if (raw !== undefined) {
          callbacks.onSunChange(parseFloat(raw));
        }
      });
    }

    this.btnMist.addEventListener('click', () => {
      this.setMistEnabled(!this.mistEnabled);
      callbacks.onMistToggle(this.mistEnabled);
    });

    for (const chip of this.focusChipButtons) {
      chip.addEventListener('click', () => {
        const focus = chip.dataset.focus as CameraFocusId | undefined;
        if (focus) {
          callbacks.onSelectFocus(focus);
        }
      });
    }

    for (const btn of this.tabButtons) {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id as StructureId | undefined;
        if (id && STRUCTURE_IDS.includes(id)) {
          callbacks.onSelectStructure(id);
        }
      });
    }

    this.btnZoomIn.addEventListener('click', () => callbacks.onZoomStep(0.78));
    this.btnZoomOut.addEventListener('click', () => callbacks.onZoomStep(1.28));
    this.btnReset.addEventListener('click', () => callbacks.onResetView());

    this.syncSunControls(DEFAULT_SUN_VALUE);
    this.syncStructureSelection(DEFAULT_STRUCTURE_ID);
    this.syncFocusChipStyles('full');
  }

  public showStatus(msg: string, isError = false): void {
    this.statusMessage.textContent = msg;
    this.statusBanner.classList.remove('hidden');
    if (isError) {
      this.statusBanner.classList.remove('bg-stone-900/95', 'text-amber-50');
      this.statusBanner.classList.add('bg-red-950/95', 'text-red-100');
    } else {
      this.statusBanner.classList.remove('bg-red-950/95', 'text-red-100');
      this.statusBanner.classList.add('bg-stone-900/95', 'text-amber-50');
    }
  }

  public hideStatus(): void {
    this.statusBanner.classList.add('hidden');
  }

  public setNotesOpen(open: boolean): void {
    this.notesOpen = open;
    this.btnNotes.setAttribute('aria-expanded', String(open));
    this.notesDrawer.setAttribute('aria-hidden', String(!open));
    const icon = this.btnNotes.querySelector('svg');

    if (open) {
      this.notesDrawer.classList.remove('drawer-closed');
      this.notesDrawer.classList.add('drawer-open');
      this.btnNotes.classList.add('bg-stone-900', 'text-amber-50');
      this.btnNotes.classList.remove('text-stone-800');
      if (icon) icon.classList.replace('text-stone-700', 'text-amber-200');
    } else {
      this.notesDrawer.classList.remove('drawer-open');
      this.notesDrawer.classList.add('drawer-closed');
      this.btnNotes.classList.remove('bg-stone-900', 'text-amber-50');
      this.btnNotes.classList.add('text-stone-800');
      if (icon) icon.classList.replace('text-amber-200', 'text-stone-700');
    }
  }

  public setMistEnabled(enabled: boolean): void {
    this.mistEnabled = enabled;
    this.btnMist.setAttribute('aria-pressed', String(enabled));
    this.btnMist.className = enabled
      ? 'hud-chip-text px-2.5 py-1 rounded-full font-semibold transition cursor-pointer flex items-center gap-1 bg-stone-900 text-amber-50'
      : 'hud-chip-text px-2.5 py-1 rounded-full font-semibold transition cursor-pointer flex items-center gap-1 text-stone-700 hover:bg-stone-900/10';
  }

  public syncSunControls(sunValue: number): void {
    this.sunSlider.value = String(sunValue);
    for (const btn of this.sunPresetButtons) {
      const presetVal = parseFloat(btn.dataset.sun ?? '-1');
      const isMatch = Math.abs(presetVal - sunValue) < 0.08;
      btn.className = isMatch
        ? 'sun-preset hud-chip-text px-2 sm:px-2.5 py-1 rounded-full font-semibold transition cursor-pointer bg-stone-900 text-amber-50'
        : 'sun-preset hud-chip-text px-2 sm:px-2.5 py-1 rounded-full font-semibold transition cursor-pointer text-stone-700 hover:bg-stone-900/10';
    }
  }

  public syncFocusChipStyles(focusKey: CameraFocusId): void {
    for (const chip of this.focusChipButtons) {
      const isMatch = chip.dataset.focus === focusKey;
      chip.className = isMatch
        ? 'focus-chip hud-chip-text px-2.5 py-1.5 rounded-full font-semibold transition cursor-pointer bg-stone-900 text-amber-50'
        : 'focus-chip hud-chip-text px-2.5 py-1.5 rounded-full font-semibold transition cursor-pointer text-stone-800 hover:bg-stone-900/10';
    }
  }

  public syncStructureSelection(id: StructureId): void {
    const spec = BUILD_NOTES[id];
    this.noteTitle.textContent = spec.title;
    this.noteSite.textContent = spec.site;
    this.noteBody.textContent = spec.body;

    for (const btn of this.tabButtons) {
      const isSelected = btn.dataset.id === id;
      btn.className = isSelected
        ? 'tab-btn tab-label-text px-3 sm:px-4 py-2 rounded-xl sm:rounded-full font-semibold transition-all cursor-pointer text-center min-h-[38px] bg-stone-900 text-amber-50 shadow-sm'
        : 'tab-btn tab-label-text px-3 sm:px-4 py-2 rounded-xl sm:rounded-full font-semibold transition-all cursor-pointer text-center min-h-[38px] text-stone-800 hover:bg-stone-900/10';
    }
  }

  private requireElement<T extends HTMLElement>(id: string): T {
    const el = document.getElementById(id);
    if (!el) {
      throw new Error(`Missing required HUD element: #${id}`);
    }
    return el as T;
  }
}
