/**
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://github.com/NG-ZORRO/ng-zorro-antd/blob/master/LICENSE
 */

import { BidiModule } from '@angular/cdk/bidi';
import { NgTemplateOutlet } from '@angular/common';
import { Component, signal, ViewEncapsulation } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { readability, RGB } from '@ctrl/tinycolor';
import { userEvent } from 'vitest/browser';

import { NzTourComponent } from './tour.component';
import {
  NzTourGap,
  NzTourMaskOptions,
  NzTourPlacement,
  NzTourPopupContainer,
  NzTourStep,
  NzTourStyles
} from './typings';

// Let the browser resolve color-mix() and composite translucent colors before measuring contrast.
function contrast(foreground: string, background: string, surface = 'white'): number {
  const context = document.createElement('canvas').getContext('2d')!;
  const paint = (color: string): RGB => {
    context.fillStyle = color;
    context.fillRect(0, 0, 1, 1);
    const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
    return { r, g, b };
  };
  paint(surface);
  const backdrop = paint(background);
  return readability(backdrop, paint(foreground));
}

@Component({
  imports: [BidiModule, NgTemplateOutlet, NzTourComponent],
  encapsulation: ViewEncapsulation.None,
  styleUrl: '../ng-zorro-antd.less',
  template: `
    <button data-opener (click)="open.set(true)">Start</button>
    <button data-target (click)="targetClicks = targetClicks + 1">Target</button>
    <button data-outside (click)="outsideClicks = outsideClicks + 1">Outside</button>
    <input data-editor aria-label="Editor" />
    <div data-container dir="rtl"></div>
    <ng-template #progress let-current="current" let-total="total">{{ current + 1 }} / {{ total }}</ng-template>
    <ng-template #actions let-defaultActions="defaultActions">
      <button class="skip" (click)="open.set(false)">Skip</button>
      <ng-container *ngTemplateOutlet="defaultActions" />
    </ng-template>
    <nz-tour
      [dir]="direction()"
      [(nzOpen)]="open"
      [nzCurrent]="current()"
      [nzSteps]="steps()"
      [nzMask]="mask()"
      [nzGap]="gap()"
      [nzPlacement]="placement()"
      [nzKeyboard]="keyboard()"
      [nzDisabledInteraction]="disabledInteraction()"
      [nzGetPopupContainer]="container()"
      [nzZIndex]="2001"
      [nzScrollIntoViewOptions]="scrollOptions()"
      [nzStyles]="styles()"
      [nzClassNames]="{ root: 'custom-root', section: 'custom-section', close: 'custom-close' }"
      [nzActionsRender]="customTemplates() ? actions : undefined"
      [nzIndicatorsRender]="customTemplates() ? progress : undefined"
      (nzCurrentChange)="currentChanges.push($event)"
      (nzOpenChange)="openChanges.push($event)"
      (nzChange)="events.push(['change', $event])"
      (nzClose)="events.push(['close', $event])"
      (nzFinish)="events.push(['finish'])"
    />
  `
})
class TourTestComponent {
  readonly open = signal(false);
  readonly current = signal<number | undefined>(undefined);
  readonly steps = signal<readonly NzTourStep[]>([]);
  readonly mask = signal<boolean | NzTourMaskOptions>(true);
  readonly gap = signal<NzTourGap>({});
  readonly placement = signal<NzTourPlacement>('bottom');
  readonly keyboard = signal(true);
  readonly direction = signal<'ltr' | 'rtl'>('ltr');
  readonly disabledInteraction = signal(false);
  readonly container = signal<NzTourPopupContainer | undefined>(undefined);
  readonly scrollOptions = signal<boolean | ScrollIntoViewOptions>(true);
  readonly styles = signal<NzTourStyles | undefined>(undefined);
  readonly customTemplates = signal(false);
  readonly events: unknown[][] = [];
  readonly currentChanges: number[] = [];
  readonly openChanges: boolean[] = [];
  targetClicks = 0;
  outsideClicks = 0;
}

describe('NzTourComponent', () => {
  let fixture: ComponentFixture<TourTestComponent>;
  let host: TourTestComponent;
  let element: HTMLElement;

  const panel = (): HTMLElement | null => document.querySelector('[role="dialog"].ant-tour');
  const action = (selector: string): HTMLButtonElement => panel()!.querySelector(selector)!;
  const next = (): HTMLButtonElement => action('.ant-tour-next-btn');
  const previous = (): HTMLButtonElement => action('.ant-tour-prev-btn');
  const button = (name: string): HTMLButtonElement => element.querySelector(`[data-${name}]`)!;

  beforeEach(async () => {
    fixture = TestBed.createComponent(TourTestComponent);
    host = fixture.componentInstance;
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('emits the destination index and finishes after close, before the button callback', async () => {
    const callback = vi.fn((event: MouseEvent) => host.events.push(['button', event.type, event.currentTarget]));
    const prevCallback = vi.fn((event: MouseEvent) => host.events.push(['previous', event.type, event.currentTarget]));
    host.steps.set([
      { title: 'One', nextButtonProps: { onClick: callback } },
      { title: 'Two', nextButtonProps: { onClick: callback }, prevButtonProps: { onClick: prevCallback } }
    ]);
    host.open.set(true);
    await fixture.whenStable();
    expect(previous()).toBeNull();

    const trigger = next();
    trigger.click();
    await fixture.whenStable();
    expect(host.events).toEqual([
      ['change', 1],
      ['button', 'click', trigger]
    ]);
    const previousButton = previous();
    previousButton.click();
    await fixture.whenStable();
    expect(host.events.slice(-2)).toEqual([
      ['change', 0],
      ['previous', 'click', previousButton]
    ]);
    expect(prevCallback).toHaveBeenCalledTimes(1);

    next().click();
    await fixture.whenStable();
    next().click();
    await fixture.whenStable();
    expect(host.events.slice(-3).map(event => event.slice(0, 2))).toEqual([
      ['close', 1],
      ['finish'],
      ['button', 'click']
    ]);
    expect(callback).toHaveBeenCalledTimes(3);
    expect(host.currentChanges).toEqual([1, 0, 1]);
    expect(host.openChanges).toEqual([false]);
    expect(host.open()).toBe(false);

    host.open.set(true);
    await fixture.whenStable();
    expect(panel()?.textContent).toContain('One');
  });

  it('honors a controlled index, hides invalid steps and handles asynchronous steps', async () => {
    host.open.set(true);
    await fixture.whenStable();
    expect(panel()).toBeNull();

    host.current.set(1);
    host.steps.set([{ title: 'One' }, { title: 'Two' }, { title: 'Three' }]);
    await fixture.whenStable();
    expect(panel()?.textContent).toContain('Two');
    next().click();
    await fixture.whenStable();
    expect(host.events).toEqual([['change', 2]]);
    expect(panel()?.textContent).toContain('Two');

    host.current.set(2);
    await fixture.whenStable();
    expect(panel()?.textContent).toContain('Three');
    host.steps.set([{ title: 'One' }]);
    await fixture.whenStable();
    expect(panel()).toBeNull();
    expect(host.events).toEqual([['change', 2]]);
  });

  it('starts at the uncontrolled default step and can close without a bound input', async () => {
    const standalone = TestBed.createComponent(NzTourComponent);
    standalone.componentRef.setInput('nzSteps', [{ title: 'First' }, { title: 'Second' }]);
    standalone.componentRef.setInput('nzDefaultCurrent', 1);
    await standalone.whenStable();
    expect(panel()?.textContent).toContain('Second');
    action('.ant-tour-close').click();
    await standalone.whenStable();
    expect(panel()).toBeNull();
  });

  it('blocks outside clicks only when masked and allows the highlight unless disabled', async () => {
    const target = button('target');
    const outside = button('outside');
    const clickAtElement = (button: HTMLButtonElement): void => {
      const { left, top, width, height } = button.getBoundingClientRect();
      document
        .elementFromPoint(left + width / 2, top + height / 2)
        ?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    };
    host.steps.set([{ title: 'Target', target }]);
    host.open.set(true);
    await fixture.whenStable();
    clickAtElement(target);
    clickAtElement(outside);
    expect(host.targetClicks).toBe(1);
    expect(host.outsideClicks).toBe(0);
    expect(host.events).toEqual([]);

    host.disabledInteraction.set(true);
    await fixture.whenStable();
    clickAtElement(target);
    expect(host.targetClicks).toBe(1);

    host.disabledInteraction.set(false);
    host.mask.set(false);
    await fixture.whenStable();
    clickAtElement(outside);
    expect(host.outsideClicks).toBe(1);
  });

  it('sets the mask bounds to the full overlay from its top-left corner', async () => {
    host.steps.set([{ title: 'Target', target: button('target') }]);
    host.open.set(true);
    await fixture.whenStable();

    const svg = document.querySelector<SVGSVGElement>('.ant-tour-mask svg')!;
    const mask = svg.querySelector('mask')!;
    expect(mask.getAttribute('maskUnits')).toBe('userSpaceOnUse');
    expect(mask.getAttribute('x')).toBe('0');
    expect(mask.getAttribute('y')).toBe('0');
    expect(mask.getAttribute('width')).toBe('100%');
    expect(mask.getAttribute('height')).toBe('100%');
    const backdrop = svg.querySelector<SVGRectElement>('rect[mask]')!;
    expect(backdrop.getAttribute('mask')).toBe(`url(#${mask.id})`);
    expect(backdrop.getBoundingClientRect()).toMatchObject({ left: 0, top: 0, right: innerWidth, bottom: innerHeight });
  });

  it('paints the right and bottom edges of the mask while leaving the target clear', async () => {
    const target = button('target');
    host.steps.set([{ title: 'Target', target }]);
    host.open.set(true);
    await fixture.whenStable();

    // The transparent click interceptor can cover the viewport even when the painted mask is clipped.
    const svg = document.querySelector<SVGSVGElement>('.ant-tour-mask svg')!.cloneNode(true) as SVGSVGElement;
    svg.setAttribute('width', '1360');
    svg.setAttribute('height', '900');
    const image = new Image();
    image.src = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext('2d')!;
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const alpha = (x: number, y: number): number => context.getImageData(x, y, 1, 1).data[3];
    const { left, top, width, height } = target.getBoundingClientRect();
    expect(alpha(left + width / 2, top + height / 2)).toBe(0);
    const center = alpha(680, 450);
    expect(center).toBeGreaterThan(0);
    expect(alpha(1359, 450)).toBe(center);
    expect(alpha(680, 899)).toBe(center);
    expect(alpha(1359, 899)).toBe(center);
  });

  it.each(['default', 'primary'] as const)('keeps %s steps and their actions distinguishable', async type => {
    host.steps.set([{ title: 'First' }, { title: 'Second', type, description: 'Details' }, { title: 'Last' }]);
    host.current.set(1);
    host.open.set(true);
    await fixture.whenStable();

    const primary = type === 'primary';
    expect(previous().classList.contains('ant-btn-background-ghost')).toBe(primary);
    expect(next().classList.contains('ant-btn-primary')).toBe(!primary);
    const section = panel()!.querySelector('.ant-tour-section')!;
    const surface = getComputedStyle(section).backgroundColor;
    for (const selector of ['.ant-tour-title', '.ant-tour-description']) {
      expect(contrast(getComputedStyle(section.querySelector(selector)!).color, surface)).toBeGreaterThanOrEqual(4.5);
    }

    const dots = section.querySelectorAll('.ant-tour-indicator');
    expect(dots[1].classList.contains('ant-tour-indicator-active')).toBe(true);
    const active = getComputedStyle(dots[1]);
    const inactive = getComputedStyle(dots[0]);
    expect(contrast(active.backgroundColor, surface)).toBeGreaterThanOrEqual(3);
    expect(inactive.backgroundColor).toBe('rgba(0, 0, 0, 0)');
    expect(inactive.borderStyle).toBe('solid');
    expect(contrast(inactive.borderColor, surface)).toBeGreaterThanOrEqual(3);

    await userEvent.tab();
    for (const control of [previous(), next()]) {
      control.style.transition = 'none';
      await userEvent.tab();
      expect(document.activeElement).toBe(control);
      const style = getComputedStyle(control);
      expect(contrast(style.color, style.backgroundColor, surface)).toBeGreaterThanOrEqual(4.5);
      expect(style.outlineStyle).toBe('solid');
      expect(contrast(style.outlineColor, surface)).toBeGreaterThanOrEqual(3);
      await userEvent.hover(control);
      expect(control.matches(':hover')).toBe(true);
      expect(contrast(style.color, style.backgroundColor, surface)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('uses the step close callback for the close button and restores focus on Escape', async () => {
    const onClose = vi.fn();
    host.steps.set([{ title: 'Tour title', onClose }, { title: 'Second step' }]);
    button('opener').focus();
    button('opener').click();
    await fixture.whenStable();
    expect(document.activeElement).toBe(panel());
    const labelledBy = panel()?.getAttribute('aria-labelledby');
    expect(document.getElementById(labelledBy!)?.textContent).toContain('Tour title');

    action('.ant-tour-close').click();
    expect(onClose).toHaveBeenCalledExactlyOnceWith();
    expect(host.events).toEqual([]);

    panel()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await fixture.whenStable();
    panel()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    expect(host.events).toEqual([
      ['change', 1],
      ['close', 1]
    ]);
    expect(panel()).toBeNull();
    expect(document.activeElement).toBe(button('opener'));
  });

  it('keeps arrow keys in editors, honors disabled shortcuts and ignores boundary keys', async () => {
    const keydown = (origin: HTMLElement, key: string): boolean =>
      origin.dispatchEvent(new KeyboardEvent('keydown', { key, cancelable: true, bubbles: true }));
    host.steps.set([{ title: 'First' }, { title: 'Last', closeIcon: false }]);
    host.open.set(true);
    await fixture.whenStable();

    expect(keydown(panel()!, 'ArrowLeft')).toBe(true);
    expect(keydown(element.querySelector('[data-editor]')!, 'ArrowRight')).toBe(true);
    host.keyboard.set(false);
    await fixture.whenStable();
    expect(keydown(panel()!, 'ArrowRight')).toBe(true);
    expect(keydown(panel()!, 'Escape')).toBe(true);
    expect(host.events).toEqual([]);

    host.keyboard.set(true);
    await fixture.whenStable();
    expect(keydown(panel()!, 'ArrowRight')).toBe(false);
    await fixture.whenStable();
    expect(panel()?.querySelector('.ant-tour-close')).toBeNull();
    expect(keydown(panel()!, 'ArrowRight')).toBe(true);
    expect(keydown(panel()!, 'Escape')).toBe(true);
    expect(host.events).toEqual([['change', 1]]);
  });

  it('includes the interactive highlight in the masked tab sequence', async () => {
    const target = button('target');
    host.steps.set([{ title: 'Target', target }]);
    host.open.set(true);
    await fixture.whenStable();
    const tab = (element: HTMLElement, shiftKey = false): boolean =>
      element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true, cancelable: true }));

    expect(tab(panel()!, true)).toBe(false);
    expect(document.activeElement).toBe(target);
    expect(tab(target)).toBe(false);
    expect(document.activeElement).toBe(action('.ant-tour-close'));

    host.disabledInteraction.set(true);
    await fixture.whenStable();
    expect(panel()?.getAttribute('aria-modal')).toBe('true');
    tab(action('.ant-tour-close'), true);
    expect(document.activeElement).toBe(next());
  });

  it('keeps real Tab presses inside the masked tour after disabling interaction and restores focus on close', async () => {
    const opener = button('opener');
    const target = button('target');
    host.steps.set([{ title: 'Target', target }]);
    await userEvent.click(opener);
    await fixture.whenStable();
    expect(document.activeElement).toBe(panel());

    await userEvent.tab({ shift: true });
    expect(document.activeElement).toBe(target);
    await userEvent.tab();
    const close = action('.ant-tour-close');
    expect(document.activeElement).toBe(close);

    host.disabledInteraction.set(true);
    await fixture.whenStable();
    expect(document.activeElement).toBe(close);
    await userEvent.tab({ shift: true });
    expect(document.activeElement).toBe(next());
    await userEvent.tab();
    expect(document.activeElement).toBe(close);

    host.disabledInteraction.set(false);
    await fixture.whenStable();
    await userEvent.tab({ shift: true });
    expect(document.activeElement).toBe(target);

    host.disabledInteraction.set(true);
    await fixture.whenStable();
    expect(document.activeElement).toBe(panel());
    await userEvent.tab();
    expect(document.activeElement).toBe(close);

    await userEvent.keyboard('{Enter}');
    await fixture.whenStable();
    expect(panel()).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it('renders semantic styles, primary steps, and custom templates with default actions', async () => {
    const target = button('target');
    host.customTemplates.set(true);
    host.styles.set({ section: { borderWidth: '1px', borderStyle: 'solid' } });
    host.mask.set({ color: 'red', style: { opacity: '0.8' } });
    host.steps.set([
      { title: 'First', target, nextButtonProps: { children: 'Continue', disabled: true, className: 'custom-next' } },
      {
        title: 'Last',
        type: 'primary',
        target,
        mask: { color: 'blue' },
        styles: { section: { borderWidth: '3px' } },
        closable: { ariaLabel: 'Exit guide', closeIcon: '×' }
      }
    ]);
    host.open.set(true);
    await fixture.whenStable();

    expect(document.querySelector('.ant-tour-mask rect[fill="red"]')).not.toBeNull();
    expect(panel()?.querySelector('.ant-tour-indicators')?.textContent).toContain('1 / 2');
    expect(next().textContent).toContain('Continue');
    expect(next().disabled).toBe(true);
    next().click();
    expect(host.events).toEqual([]);

    host.current.set(1);
    await fixture.whenStable();
    expect(document.querySelector('.ant-tour-mask rect[fill="blue"]')).not.toBeNull();
    expect(panel()?.classList.contains('ant-tour-primary')).toBe(true);
    expect(panel()?.classList.contains('custom-root')).toBe(true);
    const section = panel()?.querySelector<HTMLElement>('.custom-section');
    expect(section?.style.borderWidth).toBe('3px');
    expect(section?.style.borderStyle).toBe('solid');
    expect(action('.ant-tour-close').getAttribute('aria-label')).toBe('Exit guide');
    expect(action('.ant-tour-close').textContent).toContain('×');
    expect(panel()?.querySelector('.ant-tour-indicators')?.textContent).toContain('2 / 2');
    action('.skip').click();
    await fixture.whenStable();
    expect(panel()).toBeNull();
    expect(host.events).toEqual([]);
  });

  it('uses an explicit portal container, applies its layer index and cleans up on destruction', async () => {
    const container = element.querySelector<HTMLElement>('[data-container]')!;
    const target = button('target');
    const resolve = vi.fn(() => container);
    host.container.set(resolve);
    host.direction.set('rtl');
    host.steps.set([{ title: 'Target', target, placement: 'right' }]);
    host.open.set(true);
    await fixture.whenStable();
    expect(resolve).toHaveBeenCalledWith(target);
    expect(container.contains(panel())).toBe(true);
    expect(panel()?.parentElement?.style.zIndex).toBe('2001');
    expect(panel()?.closest('[dir]')?.getAttribute('dir')).toBe('rtl');
    host.open.set(false);
    await fixture.whenStable();
    expect(container.isConnected).toBe(true);
    expect(panel()).toBeNull();
    host.open.set(true);
    await fixture.whenStable();
    const layer = panel()?.parentElement;
    fixture.destroy();
    expect(layer?.isConnected).toBe(false);
    expect(panel()).toBeNull();
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(host.events).toEqual([]);
  });

  it('updates a dynamic target and gap, realigns after container scroll or target resize, and releases the page lock', async () => {
    const scroll = document.createElement('div');
    scroll.style.cssText = 'position:fixed; top:120px; left:250px; width:300px; height:200px; overflow:auto';
    const target = document.createElement('button');
    target.textContent = 'Offscreen target';
    target.style.cssText = 'display:block; margin-top:500px; margin-bottom:200px';
    scroll.appendChild(target);
    element.appendChild(scroll);
    const currentTarget = signal<HTMLElement | null>(null);
    host.steps.set([{ title: 'Moving target', target: () => currentTarget(), placement: 'bottomLeft' }]);
    const highlight = (): SVGRectElement => document.querySelector('.ant-tour-highlight')!;
    host.open.set(true);
    await fixture.whenStable();
    expect(highlight()).toBeNull();
    expect(panel()?.classList.contains('ant-tour-placement-center')).toBe(true);
    expect(getComputedStyle(document.documentElement).overflow).toBe('hidden');

    host.scrollOptions.set(false);
    await fixture.whenStable();
    currentTarget.set(target);
    await fixture.whenStable();
    await expect.poll(() => highlight()?.getAttribute('x')).toBe(String(target.getBoundingClientRect().left - 6));
    expect(scroll.scrollTop).toBe(0);

    host.scrollOptions.set({ block: 'center' });
    host.gap.set({ offset: [12, 3], radius: 10 });
    await fixture.whenStable();
    expect(scroll.scrollTop).toBeGreaterThan(0);
    expect(highlight().getAttribute('rx')).toBe('10');
    expect(Number(highlight().getAttribute('width'))).toBeCloseTo(target.getBoundingClientRect().width + 24);
    expect(panel()?.querySelector('.ant-tour-arrow')).not.toBeNull();

    scroll.scrollTop += 20;
    await expect.poll(() => Number(highlight().getAttribute('y'))).toBeCloseTo(target.getBoundingClientRect().top - 3);
    target.style.width = '220px';
    await expect.poll(() => Number(highlight().getAttribute('width'))).toBeCloseTo(244);
    host.open.set(false);
    await fixture.whenStable();
    expect(highlight()).toBeNull();
    expect(element.isConnected).toBe(true);
    expect(getComputedStyle(document.documentElement).overflow).not.toBe('hidden');
  });
});
