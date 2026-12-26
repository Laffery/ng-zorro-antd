/**
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://github.com/NG-ZORRO/ng-zorro-antd/blob/master/LICENSE
 */

import { NzTourGap, NzTourPlacement } from './typings';

export interface TourRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface TourHighlight extends TourRect {
  radius: number;
}

export interface TourPosition {
  left: number;
  top: number;
  placement: NzTourPlacement;
  arrowX: number;
  arrowY: number;
}

const PANEL_GAP = 8;
const VIEWPORT_MARGIN = 8;
const ARROW_INSET = 14;

const PLACEMENTS = {
  top: ['top', 0.5],
  topLeft: ['top', 0],
  topRight: ['top', 1],
  bottom: ['bottom', 0.5],
  bottomLeft: ['bottom', 0],
  bottomRight: ['bottom', 1],
  left: ['left', 0.5],
  leftTop: ['left', 0],
  leftBottom: ['left', 1],
  right: ['right', 0.5],
  rightTop: ['right', 0],
  rightBottom: ['right', 1]
} as const;

const OPPOSITE: Record<Exclude<NzTourPlacement, 'center'>, Exclude<NzTourPlacement, 'center'>> = {
  top: 'bottom',
  topLeft: 'bottomLeft',
  topRight: 'bottomRight',
  bottom: 'top',
  bottomLeft: 'topLeft',
  bottomRight: 'topRight',
  left: 'right',
  leftTop: 'rightTop',
  leftBottom: 'rightBottom',
  right: 'left',
  rightTop: 'leftTop',
  rightBottom: 'leftBottom'
};

const clamp = (value: number, min: number, max: number): number => Math.min(Math.max(value, min), Math.max(min, max));

export function getTourHighlight(rect: TourRect, gap: NzTourGap): TourHighlight {
  const offset = gap.offset ?? 6;
  const [x, y] = typeof offset === 'number' ? [offset, offset] : offset;
  const radius = gap.radius ?? 2;
  const width = Math.max(0, rect.width + 2 * x);
  const height = Math.max(0, rect.height + 2 * y);
  return {
    left: rect.left + (rect.width - width) / 2,
    top: rect.top + (rect.height - height) / 2,
    width,
    height,
    radius: Math.max(0, Number.isFinite(radius) ? radius : 2)
  };
}

export function getTourPosition(
  viewport: TourRect,
  panel: Pick<TourRect, 'width' | 'height'>,
  target: TourRect | null,
  placement: NzTourPlacement,
  pointAtCenter: boolean
): TourPosition {
  const { width, height } = panel;
  const minX = viewport.left + VIEWPORT_MARGIN;
  const maxX = viewport.left + viewport.width - VIEWPORT_MARGIN - width;
  const minY = viewport.top + VIEWPORT_MARGIN;
  const maxY = viewport.top + viewport.height - VIEWPORT_MARGIN - height;
  if (!target || placement === 'center') {
    return {
      left: clamp(viewport.left + (viewport.width - width) / 2, minX, maxX),
      top: clamp(viewport.top + (viewport.height - height) / 2, minY, maxY),
      placement: 'center',
      arrowX: 0,
      arrowY: 0
    };
  }
  const getCandidate = (
    direction: Exclude<NzTourPlacement, 'center'>
  ): { left: number; top: number; overflow: number } => {
    const [side, alignment] = PLACEMENTS[direction];
    const vertical = side === 'top' || side === 'bottom';
    const left = vertical
      ? target.left + alignment * (target.width - width)
      : side === 'left'
        ? target.left - width - PANEL_GAP
        : target.left + target.width + PANEL_GAP;
    const top = !vertical
      ? target.top + alignment * (target.height - height)
      : side === 'top'
        ? target.top - height - PANEL_GAP
        : target.top + target.height + PANEL_GAP;
    const overflow = vertical ? Math.max(minY - top, top - maxY, 0) : Math.max(minX - left, left - maxX, 0);
    return { left, top, overflow };
  };
  let candidate = getCandidate(placement);
  if (candidate.overflow > 0) {
    const opposite = getCandidate(OPPOSITE[placement]);
    if (opposite.overflow < candidate.overflow) {
      candidate = opposite;
      placement = OPPOSITE[placement];
    }
  }
  const left = clamp(candidate.left, minX, maxX);
  const top = clamp(candidate.top, minY, maxY);
  const [side, alignment] = PLACEMENTS[placement];
  const arrowOffset = (start: number, length: number, panelStart: number, panelLength: number): number => {
    const inset = pointAtCenter || alignment === 0.5 ? length / 2 : Math.min(ARROW_INSET, length / 2);
    const anchor = start + (pointAtCenter || alignment !== 1 ? inset : length - inset);
    return clamp(anchor - panelStart, ARROW_INSET, panelLength - ARROW_INSET);
  };
  return {
    left,
    top,
    placement,
    arrowX: side === 'left' ? width : side === 'right' ? 0 : arrowOffset(target.left, target.width, left, width),
    arrowY: side === 'top' ? height : side === 'bottom' ? 0 : arrowOffset(target.top, target.height, top, height)
  };
}

export function sameTourRect(a: TourRect, b: TourRect): boolean {
  return a.left === b.left && a.top === b.top && a.width === b.width && a.height === b.height;
}
