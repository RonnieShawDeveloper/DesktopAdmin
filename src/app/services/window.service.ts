import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface WindowItem {
  id: string;
  title: string;
  icon: string;
  isOpen: boolean;
}

@Injectable({ providedIn: 'root' })
export class WindowService {
  private windowsSubject = new BehaviorSubject<WindowItem[]>([]);
  public openWindows$ = this.windowsSubject.asObservable();

  open(id: string, title: string, icon: string) {
    const list = [...this.windowsSubject.getValue()];
    const idx = list.findIndex(w => w.id === id);
    if (idx === -1) {
      list.push({ id, title, icon, isOpen: true });
      console.debug('[WindowService] open: adding', id);
    } else {
      list[idx] = { ...list[idx], isOpen: true, title, icon };
      console.debug('[WindowService] open: updating', id);
    }
    // only emit if the list actually changed
    const prev = this.windowsSubject.getValue();
    const same = JSON.stringify(prev) === JSON.stringify(list);
    if (!same) {
      this.windowsSubject.next(list);
    } else {
      console.debug('[WindowService] open: no change for', id);
    }
  }

  close(id: string) {
    const list = [...this.windowsSubject.getValue()];
    const idx = list.findIndex(w => w.id === id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], isOpen: false };
      console.debug('[WindowService] close:', id);
      const prev = this.windowsSubject.getValue();
      const same = JSON.stringify(prev) === JSON.stringify(list);
      if (!same) {
        this.windowsSubject.next(list);
      } else {
        console.debug('[WindowService] close: no change for', id);
      }
    }
  }

  isOpen(id: string): boolean {
    return !!this.windowsSubject.getValue().find(w => w.id === id && w.isOpen);
  }

  toggle(id: string, title?: string, icon?: string) {
    const list = [...this.windowsSubject.getValue()];
    const idx = list.findIndex(w => w.id === id);
    if (idx === -1) {
      // open new
      list.push({ id, title: title || id, icon: icon || '◻️', isOpen: true });
      console.debug('[WindowService] toggle: opened new', id);
    } else {
      list[idx] = { ...list[idx], isOpen: !list[idx].isOpen };
      console.debug('[WindowService] toggle: toggled', id, 'isOpen=', list[idx].isOpen);
    }
    const prev = this.windowsSubject.getValue();
    const same = JSON.stringify(prev) === JSON.stringify(list);
    if (!same) {
      this.windowsSubject.next(list);
    } else {
      console.debug('[WindowService] toggle: no change for', id);
    }
  }
}
