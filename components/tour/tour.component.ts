/**
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://github.com/NG-ZORRO/ng-zorro-antd/blob/master/LICENSE
 */

import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  TemplateRef
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';

import { NzButtonComponent } from 'ng-zorro-antd/button';
import { NzStringTemplateOutletDirective } from 'ng-zorro-antd/core/outlet';
import { en_US, NzI18nService } from 'ng-zorro-antd/i18n';
import { NzIconDirective } from 'ng-zorro-antd/icon';

import { NzTourOverlayComponent, TourOverlayOptions } from './tour-overlay.component';
import {
  NzTourActionsContext,
  NzTourArrow,
  NzTourClassNames,
  NzTourClosable,
  NzTourCloseIcon,
  NzTourGap,
  NzTourMaskOptions,
  NzTourPlacement,
  NzTourPopupContainer,
  NzTourSemanticContext,
  NzTourSemanticValue,
  NzTourStep,
  NzTourStyles,
  NzTourTemplateContext,
  NzTourType
} from './typings';

let nextTourId = 0;

const getClosable = (
  closable?: NzTourClosable,
  icon?: NzTourCloseIcon
): Exclude<NzTourClosable, boolean> | false | undefined => {
  if (closable === false || (icon === false && (typeof closable !== 'object' || closable.closeIcon == null))) {
    return false;
  }
  const closeIcon = typeof icon === 'boolean' ? undefined : icon;
  if (typeof closable === 'object') {
    return { ...closable, closeIcon: closable.closeIcon ?? closeIcon };
  }
  return closable || icon !== undefined ? { closeIcon } : undefined;
};

@Component({
  selector: 'nz-tour',
  exportAs: 'nzTour',
  imports: [
    NgTemplateOutlet,
    NzButtonComponent,
    NzIconDirective,
    NzStringTemplateOutletDirective,
    NzTourOverlayComponent
  ],
  templateUrl: './tour.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NzTourComponent {
  readonly nzSteps = input<readonly NzTourStep[]>([]);
  readonly nzOpen = input<boolean>();
  readonly nzDefaultOpen = input(true, { transform: booleanAttribute });
  readonly nzCurrent = input<number>();
  readonly nzDefaultCurrent = input(0);
  readonly nzPlacement = input<NzTourPlacement>('bottom');
  readonly nzMask = input<boolean | NzTourMaskOptions>(true);
  readonly nzDisabledInteraction = input(false, { transform: booleanAttribute });
  readonly nzArrow = input<NzTourArrow>(true);
  readonly nzGap = input<NzTourGap>({});
  readonly nzKeyboard = input(true, { transform: booleanAttribute });
  readonly nzScrollIntoViewOptions = input<boolean | ScrollIntoViewOptions>(true);
  readonly nzType = input<NzTourType>('default');
  readonly nzClosable = input<NzTourClosable>();
  readonly nzCloseIcon = input<NzTourCloseIcon>();
  readonly nzIndicatorsRender = input<TemplateRef<NzTourTemplateContext>>();
  readonly nzActionsRender = input<TemplateRef<NzTourActionsContext>>();
  readonly nzClassNames = input<NzTourSemanticValue<NzTourClassNames>>();
  readonly nzStyles = input<NzTourSemanticValue<NzTourStyles>>();
  readonly nzGetPopupContainer = input<NzTourPopupContainer>();
  readonly nzZIndex = input(1001);
  readonly nzAriaLabel = input<string>();

  readonly nzOpenChange = output<boolean>();
  readonly nzCurrentChange = output<number>();
  readonly nzChange = output<number>();
  readonly nzClose = output<number>();
  readonly nzFinish = output<void>();

  private readonly browserReady = signal(false);
  private readonly internalOpen = linkedSignal(() => this.nzDefaultOpen());
  private readonly open = computed(() => this.nzOpen() ?? this.internalOpen());
  private readonly internalCurrent = linkedSignal<boolean, number>({
    source: this.open,
    computation: (open, previous) =>
      open && previous && !previous.source ? 0 : (previous?.value ?? this.nzDefaultCurrent())
  });
  protected readonly current = computed(() => this.nzCurrent() ?? this.internalCurrent());
  protected readonly step = computed(() => {
    const current = this.current();
    return this.browserReady() && this.open() ? this.nzSteps()[current] : undefined;
  });
  protected readonly context = computed<NzTourTemplateContext>(() => ({
    $implicit: this.current(),
    current: this.current(),
    total: this.nzSteps().length
  }));
  protected readonly type = computed(() => this.step()?.type ?? this.nzType());
  protected readonly isLast = computed(() => this.current() === this.nzSteps().length - 1);

  private readonly id = `nz-tour-${++nextTourId}`;
  protected readonly titleId = `${this.id}-title`;
  protected readonly descriptionId = `${this.id}-description`;
  private readonly i18n = inject(NzI18nService);
  private readonly locale = toSignal(this.i18n.localeChange, { requireSync: true });
  protected readonly labels = computed(() => this.locale().Tour ?? en_US.Tour);
  protected readonly close = computed(() => {
    const step = this.step();
    return getClosable(step?.closable, step?.closeIcon) ?? getClosable(this.nzClosable(), this.nzCloseIcon()) ?? {};
  });

  private readonly semanticContext = computed<NzTourSemanticContext>(() => ({
    current: this.current(),
    total: this.nzSteps().length,
    type: this.type(),
    step: this.step() ?? {}
  }));
  protected readonly classes = computed<NzTourClassNames>(() => {
    const global = this.nzClassNames();
    const defaults = typeof global === 'function' ? global(this.semanticContext()) : global;
    const overrides = this.step()?.classNames;
    const classes = { ...defaults };
    for (const key of Object.keys(overrides ?? {}) as Array<keyof NzTourClassNames>) {
      classes[key] = [classes[key], overrides?.[key]].filter(Boolean).join(' ');
    }
    return classes;
  });
  protected readonly styles = computed<NzTourStyles>(() => {
    const global = this.nzStyles();
    const defaults = typeof global === 'function' ? global(this.semanticContext()) : global;
    const overrides = this.step()?.styles;
    const styles = { ...defaults };
    for (const key of Object.keys(overrides ?? {}) as Array<keyof NzTourStyles>) {
      styles[key] = { ...styles[key], ...overrides?.[key] };
    }
    return styles;
  });

  protected readonly layer = computed<TourOverlayOptions>(() => {
    const step = this.step()!;
    const mask = step.mask ?? this.nzMask();
    const classes = this.classes();
    const styles = this.styles();
    return {
      target: step.target,
      current: this.current(),
      placement: step.placement ?? this.nzPlacement(),
      gap: { ...this.nzGap(), ...step.gap },
      arrow: step.arrow ?? this.nzArrow(),
      mask,
      disabledInteraction: step.disabledInteraction ?? this.nzDisabledInteraction(),
      scrollIntoViewOptions: step.scrollIntoViewOptions ?? this.nzScrollIntoViewOptions(),
      keyboard: this.nzKeyboard(),
      closable: this.close() !== false,
      getPopupContainer: this.nzGetPopupContainer(),
      zIndex: this.nzZIndex(),
      titleId: step.title ? this.titleId : null,
      descriptionId: step.description ? this.descriptionId : null,
      label: this.nzAriaLabel() ?? this.labels().tour,
      rootClass: [this.type() === 'primary' && 'ant-tour-primary', classes.root, step.className]
        .filter(Boolean)
        .join(' '),
      rootStyle: { ...styles.root, ...step.style },
      maskClass: [classes.root, classes.mask].filter(Boolean).join(' '),
      maskStyle: { ...styles.root, ...(typeof mask === 'object' ? mask.style : undefined), ...styles.mask }
    };
  });

  protected readonly buttons = computed(() => {
    const step = this.step();
    const next = {
      previous: false,
      className: 'ant-tour-next-btn',
      props: step?.nextButtonProps,
      label: this.isLast() ? this.labels().finish : this.labels().next
    };
    return this.current() === 0
      ? [next]
      : [
          {
            previous: true,
            className: 'ant-tour-prev-btn',
            props: step?.prevButtonProps,
            label: this.labels().previous
          },
          next
        ];
  });

  constructor() {
    afterNextRender(() => this.browserReady.set(true));
  }

  protected navigate(offset: number, event?: KeyboardEvent): void {
    const next = this.current() + offset;
    if (!this.step() || !this.nzSteps()[next]) {
      return;
    }
    event?.preventDefault();
    if (this.nzCurrent() === undefined) {
      this.internalCurrent.set(next);
    }
    this.nzCurrentChange.emit(next);
    this.nzChange.emit(next);
  }

  protected dismiss(): void {
    const current = this.current();
    if (this.nzOpen() === undefined) {
      this.internalOpen.set(false);
    }
    this.nzOpenChange.emit(false);
    this.nzClose.emit(current);
  }

  protected clickClose(step: NzTourStep): void {
    if (step.onClose) {
      step.onClose();
    } else {
      this.dismiss();
    }
  }

  protected clickAction(previous: boolean, event: MouseEvent): void {
    const step = this.step();
    if (!step) {
      return;
    }
    if (previous) {
      this.navigate(-1);
      step.prevButtonProps?.onClick?.(event);
    } else {
      if (this.isLast()) {
        this.dismiss();
        this.nzFinish.emit();
      } else {
        this.navigate(1);
      }
      step.nextButtonProps?.onClick?.(event);
    }
  }
}
