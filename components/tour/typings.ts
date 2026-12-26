/**
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://github.com/NG-ZORRO/ng-zorro-antd/blob/master/LICENSE
 */

import { ElementRef, TemplateRef } from '@angular/core';

import { NzButtonShape, NzButtonSize, NzButtonType } from 'ng-zorro-antd/button';

export type NzTourPlacement =
  | 'center'
  | 'top'
  | 'topLeft'
  | 'topRight'
  | 'bottom'
  | 'bottomLeft'
  | 'bottomRight'
  | 'left'
  | 'leftTop'
  | 'leftBottom'
  | 'right'
  | 'rightTop'
  | 'rightBottom';

export type NzTourType = 'default' | 'primary';
export type NzTourArrow = boolean | { pointAtCenter: boolean };
export type NzTourContent = string | TemplateRef<NzTourTemplateContext>;
export type NzTourCloseIcon = boolean | NzTourContent;
export type NzTourClosable = boolean | { closeIcon?: NzTourContent; ariaLabel?: string };

export interface NzTourTemplateContext {
  $implicit: number;
  current: number;
  total: number;
}

export interface NzTourActionsContext extends NzTourTemplateContext {
  defaultActions: TemplateRef<unknown>;
}

export type NzTourStyle = Record<string, string | number | null | undefined>;
export type NzTourSemantic =
  | 'root'
  | 'mask'
  | 'section'
  | 'close'
  | 'cover'
  | 'header'
  | 'title'
  | 'description'
  | 'footer'
  | 'indicators'
  | 'indicator'
  | 'actions';

export type NzTourClassNames = Partial<Record<NzTourSemantic, string>>;
export type NzTourStyles = Partial<Record<NzTourSemantic, NzTourStyle>>;
export interface NzTourSemanticContext {
  current: number;
  total: number;
  type: NzTourType;
  step: NzTourStep;
}

export type NzTourSemanticValue<T> = T | ((context: NzTourSemanticContext) => T);

export interface NzTourMaskOptions {
  color?: string;
  style?: NzTourStyle;
}

export interface NzTourGap {
  offset?: number | readonly [number, number];
  radius?: number;
}

export interface NzTourButtonProps {
  children?: NzTourContent;
  onClick?: (event: MouseEvent) => void;
  className?: string;
  style?: NzTourStyle;
  disabled?: boolean;
  size?: NzButtonSize;
  type?: NzButtonType;
  shape?: NzButtonShape;
  ghost?: boolean;
  danger?: boolean;
}

export type NzTourTargetElement = HTMLElement | ElementRef<HTMLElement> | null | undefined;
export type NzTourTarget = NzTourTargetElement | (() => NzTourTargetElement);
export type NzTourPopupContainer = false | ((target: HTMLElement) => HTMLElement);

export interface NzTourStep {
  title?: NzTourContent;
  description?: NzTourContent;
  cover?: TemplateRef<NzTourTemplateContext>;
  target?: NzTourTarget;
  arrow?: NzTourArrow;
  placement?: NzTourPlacement;
  scrollIntoViewOptions?: boolean | ScrollIntoViewOptions;
  mask?: boolean | NzTourMaskOptions;
  gap?: NzTourGap;
  disabledInteraction?: boolean;
  type?: NzTourType;
  closable?: NzTourClosable;
  closeIcon?: NzTourCloseIcon;
  onClose?: () => void;
  nextButtonProps?: NzTourButtonProps;
  prevButtonProps?: NzTourButtonProps;
  className?: string;
  style?: NzTourStyle;
  classNames?: NzTourClassNames;
  styles?: NzTourStyles;
}
