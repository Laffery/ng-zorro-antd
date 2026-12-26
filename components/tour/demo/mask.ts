import { Component, signal } from '@angular/core';

import { NzButtonComponent } from 'ng-zorro-antd/button';
import { NzTourComponent } from 'ng-zorro-antd/tour';

@Component({
  selector: 'nz-demo-tour-mask',
  imports: [NzButtonComponent, NzTourComponent],
  template: `
    <button nz-button type="button" (click)="open.set(true)">Begin tour</button>
    <div class="targets">
      <span #upload><button nz-button type="button">Upload</button></span>
      <span #save><button nz-button type="button">Save</button></span>
      <span #other><button nz-button type="button">Other actions</button></span>
    </div>
    <nz-tour
      [(nzOpen)]="open"
      [nzMask]="{ color: 'rgba(0, 80, 100, 0.55)', style: { boxShadow: 'inset 0 0 15px #333' } }"
      [nzSteps]="[
        { title: 'Upload file', description: 'This step inherits the tour mask.', target: upload },
        {
          title: 'Save',
          description: 'This step overrides the tour mask.',
          target: save,
          mask: { color: 'rgba(40, 0, 255, 0.4)', style: { boxShadow: 'inset 0 0 15px #fff' } }
        },
        { title: 'Other actions', description: 'This step hides the mask.', target: other, mask: false }
      ]"
    />
  `,
  styles: `
    .targets {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 16px;
    }
  `
})
export class NzDemoTourMaskComponent {
  readonly open = signal(false);
}
