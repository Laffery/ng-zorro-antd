/**
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://github.com/NG-ZORRO/ng-zorro-antd/blob/master/LICENSE
 */

import { OverlayContainer } from '@angular/cdk/overlay';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { provideNzNoAnimation } from 'ng-zorro-antd/core/animation';

import { NzTreeSelectComponent } from './tree-select.component';

describe('TreeSelect disabled state', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideNzNoAnimation()] });
  });

  it('should keep a closed control untouched when setting its disabled state', async () => {
    const fixture = TestBed.createComponent(TestDisabledTreeSelectComponent);
    const { control, openChanges } = fixture.componentInstance;
    await fixture.whenStable();
    expect(control.untouched).toBe(true);

    control.disable();
    await fixture.whenStable();
    fixture.nativeElement.querySelector('nz-tree-select').click();
    control.enable();
    await fixture.whenStable();

    expect(control.untouched).toBe(true);
    expect(openChanges).toEqual([]);
  });

  it.each(['nzDisabled', 'FormControl'])('should close the open dropdown once when disabled via %s', async source => {
    const fixture = TestBed.createComponent(TestDisabledTreeSelectComponent);
    const { control, disabled, openChanges } = fixture.componentInstance;
    const overlay = TestBed.inject(OverlayContainer).getContainerElement();
    await fixture.whenStable();
    fixture.nativeElement.querySelector('nz-tree-select').click();
    await fixture.whenStable();
    expect(overlay.querySelector('nz-tree')).not.toBeNull();

    if (source === 'nzDisabled') {
      disabled.set(true);
    } else {
      control.disable();
    }
    await fixture.whenStable();
    expect(overlay.querySelector('nz-tree')).toBeNull();
    expect(openChanges).toEqual([true, false]);
    expect(control.value).toBe('a');
  });
});

@Component({
  imports: [ReactiveFormsModule, NzTreeSelectComponent],
  template: `
    <nz-tree-select
      [formControl]="control"
      [nzNodes]="nodes"
      [nzDisabled]="disabled()"
      (nzOpenChange)="openChanges.push($event)"
    />
  `
})
class TestDisabledTreeSelectComponent {
  readonly control = new FormControl('a');
  readonly disabled = signal(false);
  readonly nodes = [{ title: 'A', key: 'a' }];
  readonly openChanges: boolean[] = [];
}
