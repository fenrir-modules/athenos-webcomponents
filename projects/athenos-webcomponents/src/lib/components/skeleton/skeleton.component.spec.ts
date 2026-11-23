import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ATH_LABELS } from '../../i18n/labels';
import { framesUntil, opacityAt, times } from '../../testing/motion';
import { AthSkeletonComponent, AthSkeletonListComponent } from './skeleton.component';

/** Style rules under `prefers-reduced-motion: reduce`, by selector. */
function reducedMotionRules(): [string, CSSStyleDeclaration][] {
  const found: [string, CSSStyleDeclaration][] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    for (const rule of Array.from(sheet.cssRules)) {
      if (!(rule instanceof CSSMediaRule) || !rule.conditionText.includes('prefers-reduced-motion'))
        continue;
      for (const inner of Array.from(rule.cssRules)) {
        if (inner instanceof CSSStyleRule) found.push([inner.selectorText, inner.style]);
      }
    }
  }
  return found;
}

describe('AthSkeletonComponent', () => {
  let fixture: ComponentFixture<AthSkeletonComponent>;
  const host = () => fixture.nativeElement as HTMLElement;

  beforeEach(() => {
    fixture = TestBed.configureTestingModule({ imports: [AthSkeletonComponent] }).createComponent(
      AthSkeletonComponent
    );
  });

  it('is sized like a real row (--row-h) and hidden from assistive tech', () => {
    fixture.componentRef.setInput('variant', 'row');
    fixture.detectChanges();
    expect(host().getBoundingClientRect().height).toBe(44);
    expect(host().getAttribute('aria-hidden')).toBe('true');
  });

  it('is a text line inside a 1.5em line box', () => {
    fixture.componentRef.setInput('variant', 'line');
    fixture.componentRef.setInput('width', '60%');
    fixture.detectChanges();
    host().style.fontSize = '20px';
    const style = getComputedStyle(host());
    expect(parseFloat(style.height)).toBe(16);
    expect(parseFloat(style.marginTop) * 2 + 16).toBe(30);
    expect(host().style.width).toBe('60%');
  });

  it('pulses unless asked not to', () => {
    fixture.detectChanges();
    expect(host().classList).toContain('ath-skeleton--animated');
    expect(getComputedStyle(host()).animationName).toContain('ath-skeleton-pulse');
    fixture.componentRef.setInput('animated', false);
    fixture.detectChanges();
    const names = getComputedStyle(host()).animationName;
    expect(names).not.toContain('pulse');
    expect(names).toContain('ath-skeleton-in');
  });

  // Perf plan P8 (web-render-7): a load quicker than 150 ms never shows grey.
  it('shows nothing for its first 150 ms, then fades in over 120 ms into the pulse', () => {
    fixture.componentRef.setInput('variant', 'row');
    fixture.detectChanges();
    const el = host();
    expect(times(getComputedStyle(el).animationDelay)).toEqual([150, 270]);
    expect(times(getComputedStyle(el).animationDuration)).toEqual([120, 1600]);
    for (const t of [0, 50, 100, 149]) expect(opacityAt(el, t)).toBe(0);
    // Its room is kept while it is hidden: nothing moves when it shows.
    expect(el.getBoundingClientRect().height).toBe(44);
    const fading = opacityAt(el, 210);
    expect(fading).toBeGreaterThan(0);
    expect(fading).toBeLessThan(0.45);
    // The pulse takes over where the fade ends, without a jump.
    expect(opacityAt(el, 268)).toBeCloseTo(0.45, 1);
    expect(opacityAt(el, 272)).toBeCloseTo(0.45, 1);
    expect(opacityAt(el, 270 + 800)).toBeCloseTo(0.85, 2);
  });

  it('paints no frame of grey while its clock is under 150 ms (real time)', async () => {
    fixture.detectChanges();
    const frames = await framesUntil(host(), 145);
    expect(frames.length).toBeGreaterThan(0);
    expect(Math.max(...frames)).toBe(0);
  });

  it('without the pulse waits the same 150 ms, then fades in to its full fill', () => {
    fixture.componentRef.setInput('animated', false);
    fixture.detectChanges();
    expect(opacityAt(host(), 140)).toBe(0);
    expect(opacityAt(host(), 400)).toBe(1);
  });

  it('stands still under prefers-reduced-motion, and still waits the 150 ms', () => {
    fixture.detectChanges();
    const rule = reducedMotionRules().find(([selector]) =>
      selector.includes('ath-skeleton--animated')
    )?.[1];
    expect(rule).toBeDefined();
    expect(rule!.animationName).not.toContain('pulse');
    expect(rule!.animationName).toContain('ath-skeleton-in');
    expect(times(rule!.animationDelay)).toEqual([150]);
    expect(times(rule!.animationDuration)).toEqual([0]);
    expect(rule!.opacity).toBe('0.65');
  });
});

describe('AthSkeletonListComponent', () => {
  it('draws count rows the height of real rows and announces loading once', () => {
    const fixture = TestBed.configureTestingModule({
      imports: [AthSkeletonListComponent],
      providers: [{ provide: ATH_LABELS, useValue: { loading: () => 'Lädt' } }],
    }).createComponent(AthSkeletonListComponent);
    fixture.componentRef.setInput('count', 3);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const cells = el.querySelectorAll<HTMLElement>('.ath-skeleton-list__cell');
    expect(cells.length).toBe(3);
    expect(cells[0].getBoundingClientRect().height).toBe(44);
    expect(el.querySelector('[role="status"]')!.textContent.trim()).toBe('Lädt');
  });

  it('shows its whole frame only from 150 ms on, the room kept; the cells pulse under it', () => {
    const fixture = TestBed.configureTestingModule({
      imports: [AthSkeletonListComponent],
    }).createComponent(AthSkeletonListComponent);
    fixture.componentRef.setInput('count', 3);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const frame = el.querySelector<HTMLElement>('.ath-skeleton-list')!;
    expect(opacityAt(frame, 100)).toBe(0);
    expect(frame.getBoundingClientRect().height).toBeGreaterThanOrEqual(3 * 44);
    expect(opacityAt(frame, 300)).toBe(1);
    const cell = el.querySelector<HTMLElement>('.ath-skeleton-list__cell')!;
    expect(getComputedStyle(cell).animationName).toContain('ath-skeleton-pulse');
    const still = reducedMotionRules().find(([selector]) =>
      /\.ath-skeleton-list(?![\w-])/.test(selector)
    )?.[1];
    expect(times(still!.animationDelay)).toEqual([150]);
  });

  it('lays out a card grid', () => {
    const fixture = TestBed.configureTestingModule({
      imports: [AthSkeletonListComponent],
    }).createComponent(AthSkeletonListComponent);
    fixture.componentRef.setInput('variant', 'card-grid');
    fixture.componentRef.setInput('count', 4);
    fixture.detectChanges();
    const cells = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>(
      '.ath-skeleton-list__cell'
    );
    expect(cells.length).toBe(4);
    expect(cells[0].getBoundingClientRect().height).toBe(168);
  });
});
