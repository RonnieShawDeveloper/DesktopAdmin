import { Component, OnDestroy, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class AppComponent implements OnDestroy {
  protected readonly title = signal('DesktopAdmin');

  // Whether to show a helper prompt suggesting fullscreen
  protected readonly showFullscreenHint = signal(false);

  private readonly fullscreenChangeHandler = () => {
    const doc: any = document;
    const inFullscreen = !!(
      doc.fullscreenElement ||
      doc.webkitFullscreenElement ||
      doc.mozFullScreenElement ||
      doc.msFullscreenElement
    );

    // When we successfully enter fullscreen, hide the hint.
    // When we leave fullscreen (back to regular windowed mode), show the hint again.
    if (inFullscreen) {
      this.showFullscreenHint.set(false);
    } else {
      const fullscreenEnabled = !!(
        doc.fullscreenEnabled ||
        doc.webkitFullscreenEnabled ||
        doc.mozFullScreenEnabled ||
        doc.msFullscreenEnabled
      );
      if (fullscreenEnabled) {
        this.showFullscreenHint.set(true);
      }
    }
  };

  constructor() {
    // Defer to next tick so document is available
    queueMicrotask(() => {
      this.checkFullscreen();
      const doc: any = document;
      doc.addEventListener('fullscreenchange', this.fullscreenChangeHandler);
      doc.addEventListener('webkitfullscreenchange', this.fullscreenChangeHandler);
      doc.addEventListener('mozfullscreenchange', this.fullscreenChangeHandler);
      doc.addEventListener('MSFullscreenChange', this.fullscreenChangeHandler);
    });
  }

  ngOnDestroy(): void {
    const doc: any = document;
    doc.removeEventListener('fullscreenchange', this.fullscreenChangeHandler);
    doc.removeEventListener('webkitfullscreenchange', this.fullscreenChangeHandler);
    doc.removeEventListener('mozfullscreenchange', this.fullscreenChangeHandler);
    doc.removeEventListener('MSFullscreenChange', this.fullscreenChangeHandler);
  }

  private checkFullscreen(): void {
    const doc: any = document;

    const inFullscreen = !!(
      doc.fullscreenElement ||
      doc.webkitFullscreenElement ||
      doc.mozFullScreenElement ||
      doc.msFullscreenElement
    );

    // Only show hint if not already fullscreen and API is supported
    const fullscreenEnabled = !!(
      doc.fullscreenEnabled ||
      doc.webkitFullscreenEnabled ||
      doc.mozFullScreenEnabled ||
      doc.msFullscreenEnabled
    );

    if (!inFullscreen && fullscreenEnabled) {
      this.showFullscreenHint.set(true);
    }
  }

  protected requestFullscreen(): void {
    const elem: any = document.documentElement;

    const request =
      elem.requestFullscreen ||
      elem.webkitRequestFullscreen ||
      elem.mozRequestFullScreen ||
      elem.msRequestFullscreen;

    if (typeof request === 'function') {
      request.call(elem).catch?.(() => {
        // If the request fails (e.g., blocked), keep the hint visible so the user can try again
      });
    }
  }

  protected dismissFullscreenHint(): void {
    this.showFullscreenHint.set(false);
  }
}
