import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { WindowService } from '../../services/window.service';
import { LoginWindowComponent } from '../login-window/login-window.component';
import { SignupWindowComponent } from '../signup-window/signup-window.component';
import { map } from 'rxjs/operators';
import { Observable, Subscription } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, LoginWindowComponent, SignupWindowComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, OnDestroy {
  currentTime = '';
  currentDate = '';

  // observable indicating whether the login window is open
  public loginWindowOpen$!: Observable<boolean>;
  // observable indicating whether the signup window is open
  public signupWindowOpen$!: Observable<boolean>;

  private timerId: any;
  private _subs = new Subscription();

  // expose auth service for template usage
  constructor(public auth: AuthService, public windowService: WindowService) {}

  ngOnInit(): void {
    // initialize loginWindowOpen$ and signupWindowOpen$ here so windowService exists
    this.loginWindowOpen$ = this.windowService.openWindows$.pipe(
      map(ws => !!ws.find(w => w.id === 'login-window' && w.isOpen))
    );
    this.signupWindowOpen$ = this.windowService.openWindows$.pipe(
      map(ws => !!ws.find(w => w.id === 'signup-window' && w.isOpen))
    );

    this._subs.add(this.windowService.openWindows$.subscribe(ws => console.debug('[Dashboard] openWindows$', ws)));
    this.updateDateTime();
    // Update once per minute; 30s for a slightly more responsive clock while staying light.
    this.timerId = setInterval(() => this.updateDateTime(), 30000);
  }

  ngOnDestroy(): void {
    this._subs.unsubscribe();
    if (this.timerId) {
      clearInterval(this.timerId);
    }
  }

  onLoginClick(): void {
    console.debug('[Dashboard] onLoginClick');
    if (!this.windowService.isOpen('login-window')) {
      setTimeout(() => this.windowService.open('login-window', 'Login', '🔐'), 0);
    } else {
      console.debug('[Dashboard] login-window already open');
    }
  }

  onLogoutClick(): void {
    this.auth.logout();
  }

  private updateDateTime(): void {
    const now = new Date();

    // Time: respect user locale with hour/minute similar to Windows clock.
    this.currentTime = now.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });

    // Date: short weekday + numeric date, localized.
    this.currentDate = now.toLocaleDateString([], {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }
}
