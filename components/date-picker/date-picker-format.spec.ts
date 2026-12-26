/**
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://github.com/NG-ZORRO/ng-zorro-antd/blob/master/LICENSE
 */

import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { vi } from 'vitest';

import { NzDatePickerComponent } from './date-picker.component';
import { NzRangePickerComponent } from './range-picker.component';
import { NzDateMode } from './standard-types';

describe('DatePicker dynamic format', () => {
  it('should update the default date and range formats when nzShowTime changes without changing the values', async () => {
    const fixture = TestBed.createComponent(TestPickerFormatComponent);
    const { date, range, showTime } = fixture.componentInstance;
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const values = (): string[] => Array.from(host.querySelectorAll('input'), input => input.value);
    const onChange = vi.fn();
    const dateChanges = date.valueChanges.subscribe(onChange);
    const rangeChanges = range.valueChanges.subscribe(onChange);
    const dates = ['2025-05-23', '2025-05-23', '2025-05-24'];
    expect(values()).toEqual(dates);

    showTime.set(true);
    await fixture.whenStable();
    expect(values()).toEqual(['2025-05-23 14:05:06', '2025-05-23 14:05:06', '2025-05-24 17:08:09']);

    showTime.set(false);
    await fixture.whenStable();
    expect(values()).toEqual(dates);
    expect(onChange).not.toHaveBeenCalled();
    dateChanges.unsubscribe();
    rangeChanges.unsubscribe();
  });

  it('should preserve a custom format until cleared and then follow the current mode', async () => {
    const fixture = TestBed.createComponent(TestPickerFormatComponent);
    const { format, showTime, mode } = fixture.componentInstance;
    format.set('dd.MM.yyyy');
    await fixture.whenStable();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');

    showTime.set(true);
    await fixture.whenStable();
    expect(input.value).toBe('23.05.2025');

    format.set('');
    await fixture.whenStable();
    expect(input.value).toBe('2025-05-23 14:05:06');

    mode.set('month');
    await fixture.whenStable();
    expect(input.value).toBe('2025-05');
  });
});

@Component({
  imports: [ReactiveFormsModule, NzDatePickerComponent, NzRangePickerComponent],
  template: `
    <nz-date-picker [formControl]="date" [nzShowTime]="showTime()" [nzFormat]="format()" [nzMode]="mode()" />
    <nz-range-picker [formControl]="range" [nzShowTime]="showTime()" />
  `
})
class TestPickerFormatComponent {
  readonly showTime = signal(false);
  readonly format = signal('');
  readonly mode = signal<NzDateMode>('date');
  readonly date = new FormControl(new Date(2025, 4, 23, 14, 5, 6));
  readonly range = new FormControl([new Date(2025, 4, 23, 14, 5, 6), new Date(2025, 4, 24, 17, 8, 9)]);
}
