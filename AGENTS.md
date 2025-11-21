Rules
- Do not provide summaries or explanations of what has been changed unless explicitly requested by the user. If the user requests change details, provide them; otherwise do NOT include summaries or explanations. This wastes context and credits.
- Always build the project after changes are made to check for errors (e.g. `npm run build` or `npx tsc --noEmit`).
- Never serve the project. The user runs and controls the dev server in their IDE.
- Do not prompt the user for next steps; wait for explicit instructions or questions.
- Keep responses minimal. Do not include change summaries unless the user requests them.

Purpose
- Short reference for assistants describing project goals, conventions, and required behavior.

Project Vision (concise)
- The app is a single-page Windows-like desktop (Windows 11 style). The Dashboard is the desktop background and remains visible at all times.
- Features open as floating windows on the Dashboard rather than navigating to different pages.
- Windows must be draggable, focusable, and support Minimize, Maximize/Restore, and Close via a title bar.
- A persistent taskbar (sticky footer) shows icons for open windows and the current Time/Date on the right, acting like the Windows 11 taskbar.
- Desktop icons (on the Dashboard) launch windows. The Dashboard is the primary UI surface.

Architecture & Implementation Guidance
- Window management:
  - Implement a central WindowService to manage window instances, z-order, minimize/restore state, size/position, and metadata (title, icon, component reference).
  - Windows register with the WindowService and are lazy-loaded (use standalone components + loadComponent).
  - Window behavior must include keyboard accessibility, focus handling, and respect prefers-reduced-motion for animations.
- Taskbar:
  - Render one icon per open window (grouping optional). Clicking an icon toggles minimize/restore.
  - Display current Time/Date at the right side of the taskbar.
- Dashboard:
  - The Dashboard loads by default and remains under floating windows. Icons on the dashboard open windows.

PWA & Installation (Windows PWA)
- Goals:
  - The app must be usable as an installable Windows PWA (Progressive Web App) and must be launched from the Windows Desktop once installed.
  - When opened in a regular browser tab, the app must not behave as if fully installed; instead it must show an Installation screen with step-by-step instructions for installing the app to Windows.
  - When running as a PWA (installed on Windows), the app should present the Dashboard and full desktop behavior.

- Required behavior on load:
  1. Immediately detect whether the app is running as an installed PWA on Windows or inside a browser tab.
     - Recommended checks (use multiple checks for reliability):
       - window.matchMedia('(display-mode: standalone)').matches
       - navigator.standalone (iOS fallback)
       - window.matchMedia('(display-mode: fullscreen)').matches or '(display-mode: minimal-ui)'
       - navigator.userAgent/Platform contains 'Windows' to confirm OS (optional server-side or runtime check).
     - Consider tracking the 'beforeinstallprompt' event to detect installability and to show a custom install UI when appropriate.
  2. If the app is NOT running as an installed PWA on Windows:
     - Immediately show the Installation screen (a simple route/component) with clear, step-by-step instructions for installing the PWA to the Windows Desktop (Edge/Chrome instructions). The app should not proceed to show or enable desktop windows until the user installs and relaunches as a PWA.
     - Include a short checklist: "Open browser menu → Install app/Apps → Install to this PC / Install app" and how to create a Desktop shortcut if browser requires manual 'Create shortcut' action.
     - Offer a small demo or preview frame (optional) but do NOT enable interaction with desktop windows unless running as PWA.
  3. If the app IS running as an installed PWA on Windows:
     - Continue to the Dashboard and enable full desktop features (window manager, taskbar, icons).

- Manifest & service worker requirements:
  - Include a Web App Manifest (`manifest.webmanifest`) with:
    - `display`: `standalone`
    - `start_url`: `/` (or with a query to force PWA behavior)
    - `scope`: `/`
    - `name` and `short_name`
    - `icons` with multiple sizes including 256x256 and 512x512 for Windows install shortcuts
    - `background_color` and `theme_color`
  - Register a Service Worker to enable offline support and to meet PWA installability criteria.
  - Ensure icons are provided in `src/assets/icons` and referenced in the manifest.
  - Consider adding `shortcuts` in the manifest for quick actions (optional).

- Install prompt & UX:
  - Listen for the `beforeinstallprompt` event and cache the event to show an in-app "Install" button on the Installation screen. Show clear instructions for Edge/Chrome on Windows if the browser hides the install UI.
  - After successful installation, the app should detect the installed state on next load and bypass the Installation screen.

- Windows specifics & caveats:
  - Different browsers and versions handle PWA installation differently. Provide concise browser-specific instructions for Edge and Chrome on Windows.
  - The OS may not always place an icon on the Desktop automatically; include instructions to manually create a Desktop shortcut from the Start Menu or app entry if necessary.
  - Do not attempt OS-level installers; rely on PWA standards and browser installation flows.

Developer Conventions (rest of file)
- Folder layout: `src/app/components`, `src/app/components/windows`, `src/app/services`, `src/app/guards`, `src/app/models`, `src/assets/icons`.
- Components: prefer standalone components (standalone: true). Each component has `.ts`, `.html`, `.css` files (separate files for separation of concerns).
- Lazy loading: use `loadComponent` for window content and top-level routes where appropriate.
- Styling: application-level styling in `src/app/app.css` and global styles in `src/styles.css`.
- Accessibility: ensure keyboard navigation, ARIA labels for title bar controls, and reduced-motion handling.

Routing & State
- Routing is used only for shell-level navigation if needed. The Dashboard is the default route and should not be replaced by window opens.
- Use WindowService for runtime window state instead of navigation-driven page changes.

Build & Workflow
- The assistant must never start/stop the dev server. The user controls the running dev server in their IDE.
- Use `npm run build` to validate structural changes when required.
- Update `tailwind.config.cjs` content array when adding new component file patterns so Tailwind scans them.

When editing (rules for contributors/assistants)
- Add new files in the appropriate folders and include `.gitkeep` if needed.
- Register new window components with the WindowService and provide a stable ID and an icon reference.
- After structural edits, run a build and fix any compile errors (missing imports, unresolved CSS vars) before committing.
- Keep edits minimal and focused; the assistant should minimize output and follow the Rules at the top.

Contact
- The assistant should wait for the user's explicit instruction before performing further actions.

Additional User Preference
- The assistant must not provide commentary or explanations about code changes unless explicitly asked. Responses should be minimal and focused on performing the requested actions.
