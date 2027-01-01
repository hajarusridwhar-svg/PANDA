# PANDA — Learn. Build. Grow.

PANDA is a student-first React + Vite learning platform using the Engineerudu website as a layout and interaction reference, with PANDA branding and original lesson wording.

## Included

- Animated editorial-style homepage: staggered word reveal, animated hero terminal, scroll-revealed five-step learning journey, code/practice/project/review/portfolio panels.
- Floating **Start Learning**, **= quick menu**, and **? help** controls on every page.
- Courses: SQL & Relational Databases (30 days), Advanced SQL (20 days), Python (30 days), and Git & GitHub (15 days), plus a Web Development coming-soon card.
- Course overview pages with phase/day navigation, individual lesson pages, concept explanations, examples, practice tasks, sample approaches, quick checks and local completion tracking.
- 16 student resources with category filters, search, official claim links and locally saved claimed status.
- Projects, opportunities, blog and about pages.
- Responsive desktop/mobile layout and dark/light theme switch.
- Scroll-morph floating glass navigation with active-page indicator.
- Scroll-linked sticky Learn / Build / Grow / Earn card stack.
- Interactive founder pass with pointer-responsive tilt and gentle lanyard swing.
- Mochi mascot with cursor-following eyes, five expression states, idle sleep/wake behaviour, page-aware greetings and a hide/restore control.
- Subtle aurora lighting, accessible focus states and reduced-motion fallbacks.

The day-by-day syllabus titles and phase grouping follow the public reference catalogue. Lesson explanations and examples in this project are original learning content rather than a verbatim copy of another site's lesson prose. Student offer availability and eligibility can change; verify each provider's current terms.

## Project notes

- The original `src/data.js` course and resource content is preserved unchanged.
- Navigation is implemented with the existing in-app page state; this upload does not contain a separate authentication system, language switcher or backend routing layer, so none was fabricated or removed.
- Interactive visual effects are implemented with React, CSS and browser APIs already available in modern browsers; no paid Framer components or additional animation dependency is required.

## Requirements

- Node.js 18 or newer
- npm

## Run on Windows

1. Extract the ZIP.
2. Open the extracted `PANDA-platform` folder.
3. Click the File Explorer address bar, type `cmd`, and press Enter.
4. Run these commands one at a time:

```cmd
npm.cmd install
npm.cmd run dev
```

5. Open the `Local` URL printed in the terminal (usually `http://localhost:5173/`). Keep the terminal open while using the website.

If you use PowerShell and npm scripts are blocked, keep using `npm.cmd` as shown above.

## Production build

```cmd
npm.cmd run build
npm.cmd run preview
```

## Data and privacy

- Lesson completion and resource claim checkmarks are stored in the current browser's `localStorage`.
- There are no accounts, backend services or cloud sync in this version.
- No Lucide icon package is used; the earlier `Github` icon export error is avoided.


## UI refinements
- Expanded Product Folder interaction for Courses and Resources.
- Prism-inspired glass cards for Projects, Blog, and Opportunities.
- Existing floating glass navigation retained.
- Existing smooth scrolling and scroll-snap settings retained.
