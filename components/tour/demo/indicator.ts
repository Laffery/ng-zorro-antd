import { Component, signal } from '@angular/core';

import { NzButtonComponent } from 'ng-zorro-antd/button';
import { NzTourComponent } from 'ng-zorro-antd/tour';

@Component({
  selector: 'nz-demo-tour-indicator',
  imports: [NzButtonComponent, NzTourComponent],
  template: `
    <button nz-button type="button" (click)="open.set(true)">Begin tour</button>
    <div class="targets">
      <span #upload><button nz-button type="button">Upload</button></span>
      <span #save><button nz-button type="button">Save</button></span>
      <span #other><button nz-button type="button">Other actions</button></span>
    </div>
    <ng-template #progress let-current="current" let-total="total">
      <span>{{ current + 1 }} / {{ total }}</span>
    </ng-template>
    <nz-tour
      [(nzOpen)]="open"
      [nzIndicatorsRender]="progress"
      [nzSteps]="[
        { title: 'Upload file', description: 'Add your files here.', target: upload },
        { title: 'Save', description: 'Save your changes.', target: save },
        { title: 'Other actions', description: 'See more actions here.', target: other }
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
export class NzDemoTourIndicatorComponent {
  readonly open = signal(false);
}
