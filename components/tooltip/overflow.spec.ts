/**
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://github.com/NG-ZORRO/ng-zorro-antd/blob/master/LICENSE
 */

import { ESCAPE } from '@angular/cdk/keycodes';
import { MutationObserverFactory } from '@angular/cdk/observers';
import { OverlayContainer } from '@angular/cdk/overlay';
import { Component, linkedSignal, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { vi } from 'vitest';

import { NzResizeObserverFactory } from 'ng-zorro-antd/cdk/resize-observer';
import { provideNzNoAnimation } from 'ng-zorro-antd/core/animation';
import { dispatchKeyboardEvent, dispatchMouseEvent } from 'ng-zorro-antd/core/testing';
import { NzTableModule } from 'ng-zorro-antd/table';

import { NzTooltipTrigger } from './base';
import { NzTooltipDirective } from './tooltip';

const longText = 'The quick brown fox jumps over the lazy dog';

describe('nzTooltipTriggerWhenOverflow', () => {
  let overlay: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideNzNoAnimation()] });
    overlay = TestBed.inject(OverlayContainer).getContainerElement();
  });

  function tooltip(): HTMLElement | null {
    return overlay.querySelector('.ant-tooltip-inner');
  }

  describe('host layout', () => {
    let fixture: ComponentFixture<OverflowHost>;
    let component: OverflowHost;
    let host: HTMLElement;
    let directive: NzTooltipDirective;

    beforeEach(() => {
      fixture = TestBed.createComponent(OverflowHost);
      component = fixture.componentInstance;
      fixture.detectChanges();
      host = fixture.nativeElement.querySelector('span');
      directive = component.tooltip();
    });

    function setText(text: string): void {
      component.text.set(text);
      fixture.detectChanges();
    }

    it('checks the current text after the hover delay and on every reuse of the same host', () => {
      vi.useFakeTimers();
      dispatchMouseEvent(host, 'mouseenter');
      vi.advanceTimersByTime(150);
      expect(tooltip()).toBeNull();
      expect(component.changes).toEqual([]);

      dispatchMouseEvent(host, 'mouseenter');
      setText(longText);
      vi.advanceTimersByTime(150);
      expect(tooltip()?.textContent).toBe(longText);
      setText(`${longText} again`);
      expect(tooltip()?.textContent).toBe(`${longText} again`);
      directive.hide();
      setText('Short');
      directive.show();
      expect(tooltip()).toBeNull();
      expect(component.changes).toEqual([true, false]);
    });

    it('closes on a text mutation even when the title and host size stay the same', async () => {
      setText(longText);
      directive.show();
      // Wait for the initial ResizeObserver notification and its scheduled check.
      await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      expect(tooltip()?.textContent).toBe(longText);
      host.firstChild!.nodeValue = 'Short';
      await vi.waitFor(() => expect(tooltip()).toBeNull());
      expect(component.changes).toEqual([true, false]);
    });

    it('closes when the parent gets wider without another trigger', async () => {
      setText(longText);
      directive.show();
      expect(tooltip()).not.toBeNull();
      host.parentElement!.style.width = '800px';
      await vi.waitFor(() => expect(tooltip()).toBeNull());
      expect(component.changes).toEqual([true, false]);
    });

    it('distinguishes a two-line clamp from normal wrapping with fractional line height and padding', () => {
      host.className = 'clamp';
      setText('First line\nSecond line');
      directive.show();
      expect(tooltip()).toBeNull();

      setText('First line\nSecond line\nThird line');
      directive.show();
      expect(tooltip()?.textContent).toBe(component.text());
      directive.hide();
      host.style.webkitLineClamp = 'none';
      directive.show();
      expect(tooltip()).toBeNull();
    });

    it('allows half a CSS pixel of rounding at the content edge, excluding padding and borders', () => {
      host.style.width = 'max-content';
      const width = host.getBoundingClientRect().width;
      for (const delta of [-0.25, 0, 0.25, 0.5]) {
        host.style.width = `${width - delta}px`;
        directive.show();
        expect(tooltip()).toBeNull();
      }
      host.style.width = `${width - 0.75}px`;
      directive.show();
      expect(tooltip()).not.toBeNull();
    });

    it('does not turn an empty title into the host text', () => {
      setText(longText);
      component.title.set(null);
      fixture.detectChanges();
      directive.show();
      expect(tooltip()).toBeNull();
      expect(component.changes).toEqual([]);
    });

    it('does not force clipping or show when the overflowing text is fully visible', () => {
      host.style.overflow = 'visible';
      setText(longText);
      expect(host.scrollWidth).toBeGreaterThan(host.clientWidth);
      directive.show();
      expect(tooltip()).toBeNull();
      expect(getComputedStyle(host).overflow).toBe('visible');
    });

    it('preserves keyboard focus and existing descriptions through Escape and blur', () => {
      component.trigger.set('focus');
      fixture.detectChanges();
      host.focus();
      expect(tooltip()).toBeNull();
      host.blur();
      setText(longText);
      host.focus();
      expect(tooltip()?.textContent).toBe(longText);
      const id = overlay.querySelector('[role="tooltip"]')!.id;
      expect(host.getAttribute('aria-describedby')?.split(' ')).toEqual(['description', id]);
      dispatchKeyboardEvent(host, 'keydown', ESCAPE);
      expect(tooltip()).toBeNull();
      expect(document.activeElement).toBe(host);
      expect(host.getAttribute('aria-describedby')).toBe('description');
      host.blur();
      host.focus();
      expect(tooltip()).not.toBeNull();
      host.blur();
      expect(tooltip()).toBeNull();
    });

    it('checks clicks and stops observing on an outside click or destruction', () => {
      const resize = vi.spyOn(TestBed.inject(NzResizeObserverFactory), 'create');
      const mutation = vi.spyOn(TestBed.inject(MutationObserverFactory), 'create');
      component.trigger.set('click');
      fixture.detectChanges();
      host.click();
      expect(tooltip()).toBeNull();
      expect(resize).not.toHaveBeenCalled();
      expect(mutation).not.toHaveBeenCalled();

      setText(longText);
      for (const close of [() => document.body.click(), () => fixture.destroy()]) {
        host.click();
        expect(tooltip()).not.toBeNull();
        const stopResize = vi.spyOn(resize.mock.results.at(-1)!.value!, 'disconnect');
        const stopMutation = vi.spyOn(mutation.mock.results.at(-1)!.value!, 'disconnect');
        close();
        expect(stopResize).toHaveBeenCalledOnce();
        expect(stopMutation).toHaveBeenCalledOnce();
      }
    });

    it('leaves ordinary tooltips unmeasured and releases observers when disabled while open', async () => {
      const width = vi.spyOn(host, 'scrollWidth', 'get');
      const resize = vi.spyOn(TestBed.inject(NzResizeObserverFactory), 'create');
      component.enabled.set(false);
      fixture.detectChanges();
      directive.show();
      expect(tooltip()?.textContent).toBe('Short');
      expect(width).not.toHaveBeenCalled();
      expect(resize).not.toHaveBeenCalled();

      component.enabled.set(true);
      setText(longText);
      await fixture.whenStable();
      const stop = vi.spyOn(resize.mock.results[0].value!, 'disconnect');
      component.enabled.set(false);
      setText('Short');
      expect(stop).toHaveBeenCalledOnce();
      expect(tooltip()?.textContent).toBe('Short');
    });
  });

  it('checks initial and subsequent two-way visibility requests after rendering the text', async () => {
    const fixture = TestBed.createComponent(ControlledHost);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
    expect(tooltip()).toBeNull();
    expect(component.visible()).toBe(false);
    expect(component.changes).toEqual([false]);

    component.text.set(longText);
    component.visible.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(tooltip()?.textContent).toBe(longText);
    component.visible.set(false);
    fixture.detectChanges();
    expect(tooltip()).toBeNull();
    expect(component.changes).toEqual([false, true, false]);
  });

  it('measures each td nzEllipsis independently and accepts the bare attribute and shorthand title', () => {
    const fixture = TestBed.createComponent(TableHost);
    fixture.detectChanges();
    const [short, long]: HTMLElement[] = fixture.nativeElement.querySelectorAll('td');
    short.click();
    expect(tooltip()).toBeNull();
    long.click();
    expect(tooltip()?.textContent).toBe(longText);
  });
});

@Component({
  imports: [NzTooltipDirective],
  template: `
    <div style="width: 120px">
      <span
        class="single"
        tabindex="0"
        aria-describedby="description"
        nz-tooltip
        [nzTooltipTitle]="title()"
        [nzTooltipTrigger]="trigger()"
        [nzTooltipTriggerWhenOverflow]="enabled()"
        (nzTooltipVisibleChange)="changes.push($event)"
        >{{ text() }}</span
      >
    </div>
    <div id="description">Description</div>
  `,
  styles: `
    span {
      display: block;
      box-sizing: border-box;
      padding: 2px 4px;
      overflow: hidden;
      border: 1px solid;
      font: 14px/21.5px sans-serif;
    }
    .single {
      white-space: nowrap;
      text-overflow: ellipsis;
    }
    .clamp {
      display: -webkit-box;
      white-space: pre-line;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
    }
  `
})
class OverflowHost {
  readonly tooltip = viewChild.required(NzTooltipDirective);
  readonly text = signal('Short');
  readonly title = linkedSignal<string | null>(() => this.text());
  readonly trigger = signal<NzTooltipTrigger>('hover');
  readonly enabled = signal(true);
  readonly changes: boolean[] = [];
}

@Component({
  imports: [NzTooltipDirective],
  template: `
    <div
      style="width: 100px; overflow: hidden; white-space: nowrap"
      [nz-tooltip]="text()"
      nzTooltipTriggerWhenOverflow
      [(nzTooltipVisible)]="visible"
      (nzTooltipVisibleChange)="changes.push($event)"
    >
      {{ text() }}
    </div>
  `
})
class ControlledHost {
  readonly text = signal('Short');
  readonly visible = signal(true);
  readonly changes: boolean[] = [];
}

@Component({
  imports: [NzTableModule, NzTooltipDirective],
  template: `
    <table style="width: 200px; table-layout: fixed">
      <tbody>
        <tr>
          @for (value of values; track value) {
            <td nzEllipsis [nz-tooltip]="value" nzTooltipTriggerWhenOverflow nzTooltipTrigger="click">{{ value }}</td>
          }
        </tr>
      </tbody>
    </table>
  `,
  styles: `
    .ant-table-cell-ellipsis {
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }
  `
})
class TableHost {
  readonly values = ['Short', longText];
}
