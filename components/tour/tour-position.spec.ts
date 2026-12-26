/**
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://github.com/NG-ZORRO/ng-zorro-antd/blob/master/LICENSE
 */

import { getTourHighlight, getTourPosition } from './tour-position';
import { NzTourPlacement } from './typings';

describe('Tour placement', () => {
  const viewport = { left: 0, top: 0, width: 800, height: 600 };
  const target = { left: 350, top: 275, width: 100, height: 50 };
  const panel = { width: 240, height: 120 };

  it.each<[NzTourPlacement, number, number]>([
    ['top', 280, 147],
    ['topLeft', 350, 147],
    ['topRight', 210, 147],
    ['bottom', 280, 333],
    ['bottomLeft', 350, 333],
    ['bottomRight', 210, 333],
    ['left', 102, 240],
    ['leftTop', 102, 275],
    ['leftBottom', 102, 205],
    ['right', 458, 240],
    ['rightTop', 458, 275],
    ['rightBottom', 458, 205],
    ['center', 280, 240]
  ])('places a panel at %s', (placement, left, top) => {
    expect(getTourPosition(viewport, panel, target, placement, false)).toMatchObject({ placement, left, top });
  });

  it('centers a targetless step even when a direction was specified', () => {
    expect(getTourPosition(viewport, panel, null, 'left', false)).toMatchObject({
      placement: 'center',
      left: 280,
      top: 240
    });
  });

  it('flips at the edge, shifts away from the viewport boundary and keeps the arrow by the target', () => {
    const position = getTourPosition(viewport, panel, { ...target, top: 2, left: 740 }, 'topLeft', true);
    expect(position).toMatchObject({ placement: 'bottomLeft', left: 552, top: 60, arrowY: 0 });
    expect(position.arrowX).toBeGreaterThan(180);
    expect(position.arrowX).toBeLessThan(panel.width);
  });

  it('aligns corner arrows differently when pointing at the center', () => {
    expect(getTourPosition(viewport, panel, target, 'bottomLeft', false).arrowX).toBe(14);
    expect(getTourPosition(viewport, panel, target, 'bottomLeft', true).arrowX).toBe(50);
    expect(getTourPosition(viewport, panel, target, 'rightTop', false).arrowY).toBe(14);
    expect(getTourPosition(viewport, panel, target, 'rightTop', true).arrowY).toBe(25);
  });

  it('expands the target by the default, uniform or two-axis gap', () => {
    expect(getTourHighlight(target, {})).toEqual({ left: 344, top: 269, width: 112, height: 62, radius: 2 });
    expect(getTourHighlight(target, { offset: 4 })).toEqual({ left: 346, top: 271, width: 108, height: 58, radius: 2 });
    expect(getTourHighlight(target, { offset: [12, 3], radius: 8 })).toEqual({
      left: 338,
      top: 272,
      width: 124,
      height: 56,
      radius: 8
    });
  });
});
