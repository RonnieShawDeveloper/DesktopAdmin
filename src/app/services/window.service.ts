import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface WindowItem {
  id: string;
  title: string;
  icon: string;
  isOpen: boolean;
  zIndex: number; // higher means closer to front
}

@Injectable({ providedIn: 'root' })
export class WindowService {
  private windowsSubject = new BehaviorSubject<WindowItem[]>([]);
  public openWindows$ = this.windowsSubject.asObservable();

  private activeWindowIdSubject = new BehaviorSubject<string | null>(null);
  public activeWindowId$ = this.activeWindowIdSubject.asObservable();

  // track highest zIndex we've assigned so far
  private nextZIndex = 1;

  private logState(context: string) {
    console.debug('[WindowService] state after', context, this.windowsSubject.getValue());
  }

  /** Bring the given window to front and mark as active, if it exists and is open. */
  focus(id: string) {
    const list = [...this.windowsSubject.getValue()];
    const idx = list.findIndex(w => w.id === id && w.isOpen);
    if (idx === -1) {
      return;
    }
    const win = list[idx];
    const newZ = ++this.nextZIndex;
    list[idx] = { ...win, zIndex: newZ };
    this.activeWindowIdSubject.next(id);
    this.windowsSubject.next(list);
    this.logState(`focus(${id})`);
  }

  /** Open a window (or bring it to front if it already exists). */
  open(id: string, title: string, icon: string) {
    const list = [...this.windowsSubject.getValue()];
    const idx = list.findIndex(w => w.id === id);
    if (idx === -1) {
      const zIndex = ++this.nextZIndex;
      list.push({ id, title, icon, isOpen: true, zIndex });
      console.debug('[WindowService] open: adding', id);
    } else {
      const prev = list[idx];
      list[idx] = { ...prev, isOpen: true, title, icon };
      console.debug('[WindowService] open: updating', id);
    }
    this.windowsSubject.next(list);
    this.logState(`open(${id})`);
    this.focus(id);
  }

  /** Close (hide) a window but keep its entry so other icons remain intact. */
  close(id: string) {
    const list = [...this.windowsSubject.getValue()];
    const idx = list.findIndex(w => w.id === id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], isOpen: false };
      console.debug('[WindowService] close:', id);
      this.windowsSubject.next(list);
      if (this.activeWindowIdSubject.getValue() === id) {
        this.activeWindowIdSubject.next(null);
      }
      this.logState(`close(${id})`);
    }
  }

  isOpen(id: string): boolean {
    return !!this.windowsSubject.getValue().find(w => w.id === id && w.isOpen);
  }

  /** Taskbar behavior: open-or-focus semantics. */
  toggle(id: string, title?: string, icon?: string) {
    const list = [...this.windowsSubject.getValue()];
    const idx = list.findIndex(w => w.id === id);
    if (idx === -1) {
      // open new and focus
      const zIndex = ++this.nextZIndex;
      list.push({ id, title: title || id, icon: icon || '◻️', isOpen: true, zIndex });
      console.debug('[WindowService] toggle: opened new', id);
      this.windowsSubject.next(list);
      this.activeWindowIdSubject.next(id);
      this.logState(`toggle(opened new): ${id}`);
      return;
    }

    const win = list[idx];

    if (!win.isOpen) {
      // window exists but is closed -> reopen and focus
      list[idx] = { ...win, isOpen: true };
      this.windowsSubject.next(list);
      this.focus(id);
      console.debug('[WindowService] toggle: reopened', id);
      this.logState(`toggle(reopened): ${id}`);
      return;
    }

    // If already open, just focus it; do not close on taskbar click.
    console.debug('[WindowService] toggle: focus existing open window', id);
    this.focus(id);
    this.logState(`toggle(focus existing): ${id}`);
  }
}
