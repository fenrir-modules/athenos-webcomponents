// ===========================================
// ATHENOS WEBCOMPONENTS - PUBLIC API
// ===========================================
// The icon files' types (lucide-icons.d.ts): ng-packagr compiles from this
// file alone, and a wildcard module declaration cannot be imported.
// eslint-disable-next-line @typescript-eslint/triple-slash-reference -- see above
/// <reference path="./lucide-icons.d.ts" />

// Components
export * from './lib/components';
export * from './lib/i18n/labels';

// Note: Styles are imported via main.scss in consuming applications
