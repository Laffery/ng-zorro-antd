/**
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://github.com/NG-ZORRO/ng-zorro-antd/blob/master/LICENSE
 */

import { addAriaReferencedId, removeAriaReferencedId } from '@angular/cdk/a11y';
import { ContentObserver } from '@angular/cdk/observers';
import { OverlayModule } from '@angular/cdk/overlay';
import {
  AfterRenderRef,
  afterNextRender,
  booleanAttribute,
  Component,
  Directive,
  ElementRef,
  EventEmitter,
  Input,
  input,
  Output,
  signal,
  SimpleChanges,
  ViewEncapsulation
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { animationFrameScheduler, auditTime, filter, fromEvent, merge, Subscription, takeUntil } from 'rxjs';

import { NzResizeObserver } from 'ng-zorro-antd/cdk/resize-observer';
import { NzNoAnimationDirective, withAnimationCheck } from 'ng-zorro-antd/core/animation';
import { isPresetColor, NzPresetColor } from 'ng-zorro-antd/core/color';
import { NzOutletModule } from 'ng-zorro-antd/core/outlet';
import { NzOverlayModule } from 'ng-zorro-antd/core/overlay';
import { NgStyleInterface, NzTSType } from 'ng-zorro-antd/core/types';

import {
  isTooltipEmpty,
  NzTooltipBaseComponent,
  NzTooltipBaseDirective,
  NzTooltipTrigger,
  PropertyMapping
} from './base';
import { isTextOverflowing } from './overflow';

@Directive({
  selector: '[nz-tooltip]',
  exportAs: 'nzTooltip',
  host: {
    '[class.ant-tooltip-open]': 'nzTooltipTriggerWhenOverflow() ? overflowVisible() : visible'
  }
})
export class NzTooltipDirective extends NzTooltipBaseDirective {
  /* eslint-disable @angular-eslint/no-input-rename, @angular-eslint/no-output-rename */
  @Input('nzTooltipTitle') override title?: NzTSType | null;
  @Input('nzTooltipTitleContext') titleContext?: object | null = null;
  @Input('nz-tooltip') override directiveTitle?: NzTSType | null;
  @Input('nzTooltipTrigger') override trigger?: NzTooltipTrigger = 'hover';
  @Input('nzTooltipPlacement') override placement?: string | string[] = 'top';
  @Input('nzTooltipOrigin') override origin?: ElementRef<HTMLElement>;
  @Input('nzTooltipVisible') override visible?: boolean;
  @Input('nzTooltipMouseEnterDelay') override mouseEnterDelay?: number;
  @Input('nzTooltipMouseLeaveDelay') override mouseLeaveDelay?: number;
  @Input('nzTooltipOverlayClassName') override overlayClassName?: string;
  @Input('nzTooltipOverlayStyle') override overlayStyle?: NgStyleInterface;
  @Input({ alias: 'nzTooltipArrowPointAtCenter', transform: booleanAttribute }) override arrowPointAtCenter?: boolean;
  @Input() nzTooltipColor?: string;
  readonly nzTooltipTriggerWhenOverflow = input(false, { transform: booleanAttribute });

  override directiveContent?: NzTSType | null = null;
  override content?: NzTSType | null = null;
  override overlayClickable?: boolean;

  @Output('nzTooltipVisibleChange') override readonly visibleChange = new EventEmitter<boolean>();

  protected readonly overflowVisible = signal(false);
  private pendingShow?: AfterRenderRef;
  private overflowSubscription?: Subscription;

  constructor() {
    super(NzTooltipComponent);
  }

  override ngOnChanges(changes: SimpleChanges): void {
    super.ngOnChanges(changes);
    if (!changes.visible && !changes.nzTooltipTriggerWhenOverflow) {
      return;
    }

    this.pendingShow?.destroy();
    this.pendingShow = undefined;
    if (!this.nzTooltipTriggerWhenOverflow()) {
      this.overflowSubscription?.unsubscribe();
      return;
    }

    // An input can change before Angular has rendered the corresponding host text.
    if (this.visible || this.component?.nzVisible) {
      this.pendingShow = afterNextRender(
        () => {
          this.pendingShow = undefined;
          const wasVisible = this.component?.nzVisible;
          this.show();
          // A rejected two-way binding needs a correction. An open tooltip already emits on hide.
          if (this.visible && !wasVisible && !this.component?.nzVisible) {
            this.visibleChange.emit(false);
          }
        },
        { injector: this.hostView.injector }
      );
    }
  }

  override show(): void {
    if (!this.nzTooltipTriggerWhenOverflow()) {
      super.show();
      return;
    }

    const host: HTMLElement = this.elementRef.nativeElement;
    if (!this.component || isTooltipEmpty(this._title) || !isTextOverflowing(host)) {
      this.hide();
      return;
    }

    super.show();
    if (this.component.nzVisible && !this.overflowVisible()) {
      this.observeOverflow(host, this.component);
    }
  }

  override hide(): void {
    this.pendingShow?.destroy();
    this.pendingShow = undefined;
    super.hide();
  }

  protected override getProxyPropertyMap(): PropertyMapping {
    return {
      ...super.getProxyPropertyMap(),
      // Defer controlled opens to show() so they cannot bypass the overflow check.
      visible: ['nzVisible', () => (this.nzTooltipTriggerWhenOverflow() && this._visible ? undefined : this._visible)],
      nzTooltipColor: ['nzColor', () => this.nzTooltipColor],
      titleContext: ['nzTitleContext', () => this.titleContext]
    };
  }

  private observeOverflow(host: HTMLElement, component: NzTooltipBaseComponent): void {
    const injector = this.hostView.injector;
    const pane = component.overlay.overlayRef.overlayElement;
    this.overflowVisible.set(true);
    this.renderer.setAttribute(pane, 'role', 'tooltip');
    addAriaReferencedId(host, 'aria-describedby', pane.id);

    this.overflowSubscription = merge(
      injector.get(NzResizeObserver).observe(host),
      injector.get(ContentObserver).observe(host),
      fromEvent(host.ownerDocument.fonts, 'loadingdone')
    )
      .pipe(
        auditTime(0, animationFrameScheduler),
        takeUntil(component.nzVisibleChange.pipe(filter(visible => !visible))),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        if (!isTextOverflowing(host)) {
          this.hide();
        }
      });

    this.overflowSubscription.add(() => {
      this.overflowSubscription = undefined;
      this.overflowVisible.set(false);
      this.renderer.removeAttribute(pane, 'role');
      removeAriaReferencedId(host, 'aria-describedby', pane.id);
    });
  }
}

@Component({
  selector: 'nz-tooltip',
  exportAs: 'nzTooltipComponent',
  encapsulation: ViewEncapsulation.None,
  template: `
    <ng-template
      #overlay="cdkConnectedOverlay"
      cdkConnectedOverlay
      nzConnectedOverlay
      [cdkConnectedOverlayOrigin]="origin"
      [cdkConnectedOverlayOpen]="_visible"
      [cdkConnectedOverlayPositions]="_positions"
      [nzArrowPointAtCenter]="nzArrowPointAtCenter"
      (overlayOutsideClick)="onClickOutside($event)"
      (detach)="hide()"
      (positionChange)="onPositionChange($event)"
    >
      <div
        class="ant-tooltip"
        [class.ant-tooltip-rtl]="dir() === 'rtl'"
        [class]="_classMap"
        [style]="nzOverlayStyle"
        [nzNoAnimation]="!!noAnimation?.nzNoAnimation?.()"
        [animate.enter]="zoomAnimationEnter()"
        [animate.leave]="zoomAnimationLeave()"
      >
        <div class="ant-tooltip-arrow" [style]="_arrowStyleMap"></div>
        <div class="ant-tooltip-content">
          <div class="ant-tooltip-inner" [style]="_contentStyleMap">
            <ng-container *nzStringTemplateOutlet="nzTitle; context: nzTitleContext">{{ nzTitle }}</ng-container>
          </div>
        </div>
      </div>
    </ng-template>
  `,
  imports: [OverlayModule, NzNoAnimationDirective, NzOutletModule, NzOverlayModule]
})
export class NzTooltipComponent extends NzTooltipBaseComponent {
  protected _animationPrefix = 'ant-zoom-big-fast';
  override nzTitle: NzTSType | null = null;
  nzTitleContext: object | null = null;
  nzColor?: string | NzPresetColor;

  protected _arrowStyleMap: NgStyleInterface = {};
  protected _contentStyleMap: NgStyleInterface = {};

  protected readonly zoomAnimationEnter = withAnimationCheck(
    () => `${this._animationPrefix}-enter ${this._animationPrefix}-enter-active`
  );
  protected readonly zoomAnimationLeave = withAnimationCheck(
    () => `${this._animationPrefix}-leave ${this._animationPrefix}-leave-active`
  );

  protected isEmpty(): boolean {
    return isTooltipEmpty(this.nzTitle);
  }

  protected override updateStyles(): void {
    const isColorPreset = this.nzColor && isPresetColor(this.nzColor);

    this._classMap = {
      ...this.transformClassListToMap(this.nzOverlayClassName),
      [`${this._prefix}-placement-${this.preferredPlacement}`]: true,
      [`${this._prefix}-${this.nzColor}`]: isColorPreset
    };

    this._contentStyleMap = {
      backgroundColor: !!this.nzColor && !isColorPreset ? this.nzColor : null
    };

    this._arrowStyleMap = {
      '--antd-arrow-background-color': !!this.nzColor && !isColorPreset ? this.nzColor : null
    };
  }
}
