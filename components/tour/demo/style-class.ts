import { Component, signal, ViewEncapsulation } from '@angular/core';

import { NzButtonComponent } from 'ng-zorro-antd/button';
import { NzTourComponent, NzTourClassNames, NzTourStyles, NzTourSemanticContext } from 'ng-zorro-antd/tour';

@Component({
  selector: 'nz-demo-tour-style-class',
  imports: [NzButtonComponent, NzTourComponent],
  encapsulation: ViewEncapsulation.None,
  template: `
    <button nz-button type="button" (click)="mode.set('object'); open.set(true)">Use style map</button>
    <button nz-button type="button" (click)="mode.set('function'); open.set(true)">Use style function</button>
    <div class="targets">
      <span #upload><button nz-button type="button">Upload</button></span>
      <span #save><button nz-button type="button">Save</button></span>
      <span #other><button nz-button type="button">Other actions</button></span>
    </div>
    <nz-tour
      [(nzOpen)]="open"
      [nzType]="mode() === 'function' ? 'primary' : 'default'"
      [nzArrow]="false"
      [nzClassNames]="classNames"
      [nzStyles]="mode() === 'function' ? styleForStep : styles"
      [nzSteps]="[
        { title: 'Upload file', description: 'Add your files here.', target: upload },
        { title: 'Save', target: save, nextButtonProps: { style: { borderRadius: '8px' }, children: 'Continue' } },
        { title: 'Other actions', target: other, styles: { section: { borderWidth: '3px' } } }
      ]"
    />
  `,
  styles: `
    nz-demo-tour-style-class .targets {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 16px;
    }

    .tour-demo-section {
      border-radius: 12px;
    }

    .tour-demo-title {
      text-transform: uppercase;
    }
  `
})
export class NzDemoTourStyleClassComponent {
  readonly open = signal(false);
  readonly mode = signal<'object' | 'function'>('object');
  readonly classNames: NzTourClassNames = {
    root: 'tour-demo-root',
    section: 'tour-demo-section',
    title: 'tour-demo-title'
  };
  readonly styles: NzTourStyles = { section: { border: '2px solid #4096ff' }, title: { fontSize: '18px' } };
  readonly styleForStep = ({ current, type }: NzTourSemanticContext): NzTourStyles => ({
    section: { border: type === 'primary' ? '2px solid #c9b6ff' : '2px solid #4096ff' },
    title: { letterSpacing: current === 0 ? '0.04em' : 'normal' }
  });
}
