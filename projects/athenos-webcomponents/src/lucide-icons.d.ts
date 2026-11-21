// One icon file of the `lucide` package, imported by path (perf P3.9): through
// the `lucide` barrel the bundler keeps every icon the app uses in one place,
// the library's chunk, so each route loaded all of them. The barrel's types
// stay the source of the shape. ng-packagr compiles from public-api.ts only,
// which references this file; it is not part of the published types.
declare module 'lucide/dist/esm/icons/*.mjs' {
  import type { IconNode } from 'lucide';
  const icon: IconNode;
  export default icon;
}
