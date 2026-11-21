// ===========================================
// ATHENOS WEBCOMPONENTS - ICONS ENTRY POINT
// ===========================================
//
// `@athenos/webcomponents/icons`: every Lucide icon as plain data, from the
// framework-free `lucide` package (quality package W4-A). Kept for older
// callers only: import an icon by its file instead (perf P3.9), and draw it
// with `ath-icon` from the main entry:
//
//   import { AthIconComponent } from '@athenos/webcomponents';
//   import Users from 'lucide/dist/esm/icons/users.mjs';
//   <ath-icon [img]="Users" [size]="16" />
//
// Through this barrel the bundler keeps the `lucide` barrel as one module:
// every icon the app imports anywhere lands next to it, in one chunk that
// every route loads. By path, each icon goes to the chunk that draws it.
// The library's own components import by path too (lint rule).

export * from 'lucide';
