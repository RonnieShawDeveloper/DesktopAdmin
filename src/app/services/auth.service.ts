import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { map } from 'rxjs/operators';

export interface User {
  name: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  // hold current user or null
  private userSubject = new BehaviorSubject<User | null>(null);

  // Observable for templates/components
  public currentUser$ = this.userSubject.asObservable();

  // Derived boolean observable for logged-in state
  public isLoggedIn$ = this.userSubject.asObservable().pipe(map(u => !!u));

  login(name?: string): void {
    const userName = name && name.trim() ? name.trim() : 'User';
    this.userSubject.next({ name: userName });
  }

  logout(): void {
    this.userSubject.next(null);
  }
}
