import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WindowService } from '../../services/window.service';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';

@Component({
  selector: 'app-signup-window',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './signup-window.component.html',
  styleUrls: ['./signup-window.component.css']
})
export class SignupWindowComponent implements OnInit, OnDestroy {
  @ViewChild('windowRef', { static: true }) windowRef!: ElementRef<HTMLDivElement>;

  id = 'signup-window';
  title = 'Sign up';
  icon = '📝';

  isDragging = false;
  offset = { x: 0, y: 0 };
  submitted = false;

  signupForm: FormGroup;

  constructor(private windowService: WindowService) {
    this.signupForm = new FormGroup({
      firstName: new FormControl('', Validators.required),
      middleInitial: new FormControl('', [Validators.maxLength(1)]),
      lastName: new FormControl('', Validators.required),
      street: new FormControl('', Validators.required),
      city: new FormControl('', Validators.required),
      state: new FormControl('', Validators.required),
      zip: new FormControl('', Validators.required),
      phone: new FormControl('', Validators.required),
      department: new FormControl('', Validators.required),
      supervisorName: new FormControl('', Validators.required),
      supervisorContact: new FormControl('', Validators.required)
    });
  }

  ngOnInit(): void {
    // center window on screen
    setTimeout(() => {
      const el = this.windowRef?.nativeElement;
      if (!el) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const rect = el.getBoundingClientRect();
      el.style.top = `${Math.max((vh - rect.height) / 2, 0)}px`;
      el.style.left = `${Math.max((vw - rect.width) / 2, 0)}px`;
      el.style.opacity = '1';
      // focus this window when it appears
      this.windowService.focus(this.id);
    });
  }

  ngOnDestroy(): void {}

  startDrag(ev: MouseEvent) {
    ev.preventDefault();
    const el = this.windowRef.nativeElement;
    const rect = el.getBoundingClientRect();
    this.offset.x = ev.clientX - rect.left;
    this.offset.y = ev.clientY - rect.top;
    this.isDragging = true;
    // mark as focused when user starts dragging
    this.windowService.focus(this.id);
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
    this.windowService.close(this.id);
  }

  onSubmit() {
    if (this.signupForm.valid) {
      this.submitted = true;
      // In a real app, you'd send the data to a server here.
      // For this demo, we'll just show the message and close the window after a delay.
      setTimeout(() => {
        this.close();
        alert('Admins will be notified of your access request.');
      }, 2000); // Wait 2 seconds before closing
    }
  }
}
