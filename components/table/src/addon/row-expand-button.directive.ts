/**
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://github.com/NG-ZORRO/ng-zorro-antd/blob/master/LICENSE
 */

import { Directive, EventEmitter, inject, Input, Output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';

import { en_US, NzI18nService } from 'ng-zorro-antd/i18n';

@Directive({
  selector: 'button[nz-row-expand-button]',
  host: {
    class: 'ant-table-row-expand-icon',
    '[type]': `'button'`,
    '[attr.aria-expanded]': 'spaceMode ? null : expand',
    '[attr.aria-label]': 'spaceMode ? null : actionLabel',
    '[class.ant-table-row-expand-icon-expanded]': `!spaceMode && expand === true`,
    '[class.ant-table-row-expand-icon-collapsed]': `!spaceMode && expand === false`,
    '[class.ant-table-row-expand-icon-spaced]': 'spaceMode',
    '(click)': 'onHostClick()'
  }
})
export class NzRowExpandButtonDirective {
  private readonly locale = toSignal(inject(NzI18nService).localeChange, { requireSync: true });

  @Input() expand = false;
  @Input() spaceMode = false;
  @Output() readonly expandChange = new EventEmitter();

  protected get actionLabel(): string | undefined {
    const action = this.expand ? 'collapse' : 'expand';
    return this.locale().Table[action] || en_US.Table[action];
  }

  onHostClick(): void {
    if (!this.spaceMode) {
      this.expand = !this.expand;
      this.expandChange.next(this.expand);
    }
  }
}
