/**
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://github.com/NG-ZORRO/ng-zorro-antd/blob/master/LICENSE
 */

function clips(overflow: string): boolean {
  return overflow === 'hidden' || overflow === 'clip';
}

export function isTextOverflowing(host: HTMLElement): boolean {
  const view = host.ownerDocument.defaultView;
  if (!view || !host.isConnected || !host.clientWidth || !host.clientHeight) {
    return false;
  }

  const style = view.getComputedStyle(host);
  if (style.visibility !== 'visible') {
    return false;
  }

  if (clips(style.overflowY) && Number(style.webkitLineClamp) > 0 && host.scrollHeight - host.clientHeight > 1) {
    return true;
  }

  if (!clips(style.overflowX) || style.whiteSpace !== 'nowrap') {
    return false;
  }

  if (host.scrollWidth - host.clientWidth > 1) {
    return true;
  }

  // Scroll metrics round to whole CSS pixels. Resolve close calls only for simple, unscaled text.
  if (host.childElementCount || parseFloat(style.textIndent) !== 0) {
    return false;
  }

  const width = host.getBoundingClientRect().width;
  if (Math.abs(width - host.offsetWidth) > 0.5) {
    return false;
  }

  const contentWidth =
    width -
    parseFloat(style.paddingLeft) -
    parseFloat(style.paddingRight) -
    parseFloat(style.borderLeftWidth) -
    parseFloat(style.borderRightWidth);
  const range = host.ownerDocument.createRange();
  range.selectNodeContents(host);
  return range.getBoundingClientRect().width - contentWidth > 0.5;
}
