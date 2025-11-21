import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { WindowService } from '../../services/window.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login-window',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login-window.component.html',
  styleUrls: ['./login-window.component.css']
})
export class LoginWindowComponent implements OnInit, OnDestroy {
  @ViewChild('windowRef', { static: true }) windowRef!: ElementRef<HTMLDivElement>;

  id = 'login-window';
  title = 'Login';
  icon = '🔐';

  isDragging = false;
  offset = { x: 0, y: 0 };

  username = '';
  password = '';

  constructor(private windowService: WindowService, private auth: AuthService) {}

  ngOnInit(): void {
    console.debug('[LoginWindow] ngOnInit');
    // Do not call windowService.open here. The dashboard should open the window.
    // Center the window using viewport size
    setTimeout(() => {
      const el = this.windowRef?.nativeElement;
      if (!el) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const rect = el.getBoundingClientRect();
      el.style.top = `${Math.max((vh - rect.height) / 2, 0)}px`;
      el.style.left = `${Math.max((vw - rect.width) / 2, 0)}px`;
      el.style.opacity = '1';
    });
  }

  ngOnDestroy(): void {
    console.debug('[LoginWindow] ngOnDestroy');
    // nothing special to clean up; pointer events are bound to the window element
  }

  startDrag(ev: MouseEvent) {
    console.debug('[LoginWindow] startDrag (mouse)');
    ev.preventDefault();
    const el = this.windowRef.nativeElement;
    const rect = el.getBoundingClientRect();
    this.offset.x = ev.clientX - rect.left;
    this.offset.y = ev.clientY - rect.top;
    this.isDragging = true;
    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('mouseup', this.onMouseUp);
  }

  private onMouseMove = (ev: MouseEvent) => {
    if (!this.isDragging) return;
    const el = this.windowRef.nativeElement;
    el.style.top = `${ev.clientY - this.offset.y}px`;
    el.style.left = `${ev.clientX - this.offset.x}px`;
  };

  private onMouseUp = () => {
    this.isDragging = false;
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('mouseup', this.onMouseUp);
  };

  close() {
    console.debug('[LoginWindow] close');
    this.windowService.close(this.id);
  }

  submit() {
    console.debug('[LoginWindow] submit');
    // basic validation
    if (!this.username.trim()) {
      alert('Please enter a username');
      return;
    }
    // call auth service
    this.auth.login(this.username.trim());
    this.close();
  }

  // drag listeners are attached/detached on window in startDrag/onMouseUp
}
