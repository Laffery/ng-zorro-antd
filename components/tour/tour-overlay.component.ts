/**
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://github.com/NG-ZORRO/ng-zorro-antd/blob/master/LICENSE
 */

import { InteractivityChecker } from '@angular/cdk/a11y';
import { Directionality } from '@angular/cdk/bidi';
import { DomPortal, DomPortalOutlet } from '@angular/cdk/portal';
import { DOCUMENT, NgTemplateOutlet } from '@angular/common';
import {
  afterEveryRender,
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  signal,
  TemplateRef,
  untracked,
  viewChild
} from '@angular/core';

import {
  getTourHighlight,
  getTourPosition,
  sameTourRect,
  TourHighlight,
  TourPosition,
  TourRect
} from './tour-position';
import {
  NzTourArrow,
  NzTourGap,
  NzTourMaskOptions,
  NzTourPlacement,
  NzTourPopupContainer,
  NzTourStyle,
  NzTourTarget
} from './typings';

export interface TourOverlayOptions {
  target: NzTourTarget;
  current: number;
  placement: NzTourPlacement;
  gap: NzTourGap;
  arrow: NzTourArrow;
  mask: boolean | NzTourMaskOptions;
  disabledInteraction: boolean;
  scrollIntoViewOptions: boolean | ScrollIntoViewOptions;
  keyboard: boolean;
  closable: boolean;
  getPopupContainer: NzTourPopupContainer | undefined;
  zIndex: number;
  titleId: string | null;
  descriptionId: string | null;
  label: string;
  rootClass: string;
  rootStyle: NzTourStyle;
  maskClass: string;
  maskStyle: NzTourStyle;
}

interface TourLayout {
  highlight: TourHighlight | null;
  panel: TourPosition;
}

let nextMaskId = 0;

@Component({
  selector: 'nz-tour-overlay',
  imports: [NgTemplateOutlet],
  templateUrl: './tour-overlay.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NzTourOverlayComponent {
  readonly options = input.required<TourOverlayOptions>();
  readonly content = input.required<TemplateRef<unknown>>();
  readonly navigate = output<{ offset: number; event: KeyboardEvent }>();
  readonly dismiss = output<void>();

  protected readonly direction = inject(Directionality).valueSignal;
  protected readonly maskId = `nz-tour-mask-${++nextMaskId}`;
  protected readonly layout = signal<TourLayout | null>(null);
  protected readonly highlight = computed(() => this.layout()?.highlight ?? null);
  protected readonly maskColor = computed(() => {
    const mask = this.options().mask;
    return (typeof mask === 'object' && mask.color) || 'rgba(0, 0, 0, 0.5)';
  });
  protected readonly highlightInteractive = computed(() => !!this.highlight() && !this.options().disabledInteraction);
  protected readonly blocksOutside = computed(() => !!this.options().mask || !this.highlightInteractive());
  protected readonly outsidePath = computed(() => {
    const highlight = this.highlight();
    if (!highlight) {
      return '';
    }
    const { left, top, width, height } = highlight;
    const bounds = this.maskBounds();
    return `M0 0 H${bounds.width} V${bounds.height} H0 Z M${left} ${top} h${width} v${height} h${-width} Z`;
  });

  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly interactivity = inject(InteractivityChecker);
  private readonly layer = viewChild.required<ElementRef<HTMLElement>>('layer');
  private readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');
  private readonly layerHost = inject(ElementRef<HTMLElement>).nativeElement;
  private readonly maskBounds = signal<Pick<TourRect, 'width' | 'height'>>({ width: 0, height: 0 });

  private outlet?: DomPortalOutlet;
  private resizeObserver?: ResizeObserver;
  private target: HTMLElement | null = null;
  private initialFocus: HTMLElement | null = null;
  private focusPanel = false;
  private current?: number;
  private scrollOptions?: boolean | ScrollIntoViewOptions;

  constructor() {
    afterRenderEffect(() => {
      if (!this.resizeObserver) {
        this.connect(this.layer().nativeElement);
      }
      this.updateLayout();
    });
    afterEveryRender(() => {
      const panel = this.panel().nativeElement;
      if (this.focusPanel && !panel.inert) {
        this.focusPanel = false;
        panel.focus({ preventScroll: true });
      }
    });
  }

  private connect(layer: HTMLElement): void {
    const win = this.document.defaultView!;
    this.initialFocus = this.document.activeElement instanceof win.HTMLElement ? this.document.activeElement : null;
    this.focusPanel = true;

    let frame: number | undefined;
    const schedule = (): void => {
      if (frame === undefined) {
        frame = win.requestAnimationFrame(() => {
          frame = undefined;
          this.updateLayout();
        });
      }
    };
    const observer = new ResizeObserver(schedule);
    this.resizeObserver = observer;
    observer.observe(layer);
    observer.observe(this.panel().nativeElement);

    const mutations = new MutationObserver(records => {
      if (records.some(record => !layer.contains(record.target))) {
        schedule();
      }
    });
    mutations.observe(this.document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'style', 'hidden']
    });
    const keydown = (event: KeyboardEvent): void => this.onKeydown(event);
    win.addEventListener('keydown', keydown);
    win.addEventListener('resize', schedule);
    win.addEventListener('scroll', schedule, { capture: true, passive: true });
    this.destroyRef.onDestroy(() => {
      win.removeEventListener('keydown', keydown);
      win.removeEventListener('resize', schedule);
      win.removeEventListener('scroll', schedule, true);
      observer.disconnect();
      mutations.disconnect();
      if (frame !== undefined) {
        win.cancelAnimationFrame(frame);
      }
      const active = this.document.activeElement;
      const restoreFocus = layer.contains(active) || this.target?.contains(active) || active === this.document.body;
      this.outlet?.detach();
      layer.remove();
      if (restoreFocus && this.initialFocus?.isConnected) {
        this.initialFocus.focus({ preventScroll: true });
      }
    });
  }

  private updateLayout(): void {
    const options = this.options();
    const layer = this.layer().nativeElement;
    const panel = this.panel().nativeElement;
    const win = this.document.defaultView!;
    const resolved = typeof options.target === 'function' ? options.target() : options.target;
    const node = resolved instanceof ElementRef ? resolved.nativeElement : resolved;
    const target = node?.isConnected ? node : null;
    const container =
      options.getPopupContainer === false
        ? this.layerHost
        : (options.getPopupContainer?.(target ?? this.document.body) ?? this.document.body);

    if (this.outlet?.outletElement !== container) {
      // The outlet uses a caller-owned element. Disposing a DomPortalOutlet removes that element.
      this.outlet?.detach();
      this.outlet = new DomPortalOutlet(container);
      this.outlet.attach(new DomPortal(layer));
    }
    const root = layer.getBoundingClientRect();
    const scaleX = root.width / layer.clientWidth || 1;
    const scaleY = root.height / layer.clientHeight || 1;
    const viewport = {
      left: Math.max(0, -root.left / scaleX),
      top: Math.max(0, -root.top / scaleY),
      width: Math.max(0, Math.min(win.innerWidth, root.right) - Math.max(0, root.left)) / scaleX,
      height: Math.max(0, Math.min(win.innerHeight, root.bottom) - Math.max(0, root.top)) / scaleY
    };

    const stepChanged = options.current !== this.current;
    const targetChanged = target !== this.target;
    if (targetChanged) {
      if (this.target) {
        this.resizeObserver?.unobserve(this.target);
      }
      if (target) {
        this.resizeObserver?.observe(target);
      }
    }
    if (
      target &&
      options.scrollIntoViewOptions !== false &&
      (stepChanged || targetChanged || options.scrollIntoViewOptions !== this.scrollOptions) &&
      !this.isVisible(target, win)
    ) {
      target.scrollIntoView(
        options.scrollIntoViewOptions === true ? { block: 'center', inline: 'center' } : options.scrollIntoViewOptions
      );
    }
    this.target = target;
    this.current = options.current;
    this.scrollOptions = options.scrollIntoViewOptions;
    const active = this.document.activeElement;
    if (
      (stepChanged && active === this.document.body) ||
      (options.disabledInteraction && target?.contains(active) && !panel.contains(active))
    ) {
      this.focusPanel = true;
    }
    const rect = target?.getBoundingClientRect();
    const highlight = rect
      ? getTourHighlight(
          {
            left: (rect.left - root.left) / scaleX,
            top: (rect.top - root.top) / scaleY,
            width: rect.width / scaleX,
            height: rect.height / scaleY
          },
          options.gap
        )
      : null;
    const position = getTourPosition(
      viewport,
      { width: panel.offsetWidth, height: panel.offsetHeight },
      highlight,
      options.placement,
      typeof options.arrow === 'object' && options.arrow.pointAtCenter
    );
    const previous = untracked(this.layout);
    const sameHighlight =
      previous?.highlight && highlight
        ? sameTourRect(previous.highlight, highlight) && previous.highlight.radius === highlight.radius
        : previous?.highlight === highlight;
    if (
      !previous ||
      !sameHighlight ||
      previous.panel.left !== position.left ||
      previous.panel.top !== position.top ||
      previous.panel.placement !== position.placement ||
      previous.panel.arrowX !== position.arrowX ||
      previous.panel.arrowY !== position.arrowY
    ) {
      this.layout.set({ highlight, panel: position });
    }
    this.updateMaskBounds();
  }

  private updateMaskBounds(): void {
    const { clientWidth: width, clientHeight: height } = this.layer().nativeElement;
    const previous = untracked(this.maskBounds);
    if (width !== previous.width || height !== previous.height) {
      this.maskBounds.set({ width, height });
    }
  }

  private isVisible(target: HTMLElement, win: Window): boolean {
    const rect = target.getBoundingClientRect();
    if (rect.left < 0 || rect.top < 0 || rect.right > win.innerWidth || rect.bottom > win.innerHeight) {
      return false;
    }
    for (let parent = target.parentElement; parent && parent !== this.document.body; parent = parent.parentElement) {
      const style = win.getComputedStyle(parent);
      const bounds = parent.getBoundingClientRect();
      if (
        (/auto|scroll|hidden/.test(style.overflowX) && (rect.left < bounds.left || rect.right > bounds.right)) ||
        (/auto|scroll|hidden/.test(style.overflowY) && (rect.top < bounds.top || rect.bottom > bounds.bottom))
      ) {
        return false;
      }
    }
    return true;
  }

  private onKeydown(event: KeyboardEvent): void {
    const options = this.options();
    const layer = this.layer().nativeElement;
    const stack = Array.from(this.document.querySelectorAll<HTMLElement>('.ant-tour-layer'));
    const topLayer = stack.reduce<HTMLElement | null>(
      (top, candidate) => (!top || Number(candidate.style.zIndex) >= Number(top.style.zIndex) ? candidate : top),
      null
    );
    if (event.defaultPrevented || topLayer !== layer) {
      return;
    }
    if (event.key === 'Tab' && this.blocksOutside()) {
      this.moveFocus(event);
      return;
    }
    if (!options.keyboard) {
      return;
    }
    if (event.key === 'Escape' && options.closable) {
      event.preventDefault();
      this.dismiss.emit();
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      const origin = event.composedPath()[0];
      const win = this.document.defaultView!;
      if (
        origin instanceof win.HTMLElement &&
        (origin.isContentEditable ||
          origin.closest('input, textarea, select, [role="textbox"], [role="combobox"], [role="spinbutton"]'))
      ) {
        return;
      }
      this.navigate.emit({ offset: event.key === 'ArrowLeft' ? -1 : 1, event });
    }
  }

  private moveFocus(event: KeyboardEvent): void {
    const panel = this.panel().nativeElement;
    const candidates = Array.from(panel.querySelectorAll<HTMLElement>('*'));
    if (this.target && this.highlightInteractive()) {
      candidates.push(this.target, ...Array.from(this.target.querySelectorAll<HTMLElement>('*')));
    }
    const focusable = candidates.filter(
      element => this.interactivity.isFocusable(element) && this.interactivity.isTabbable(element)
    );
    const index = focusable.findIndex(element => element === this.document.activeElement);
    const next = event.shiftKey
      ? index <= 0
        ? focusable.at(-1)
        : focusable[index - 1]
      : (focusable[index + 1] ?? focusable[0]);

    event.preventDefault();
    (next ?? panel).focus({ preventScroll: true });
  }
}
