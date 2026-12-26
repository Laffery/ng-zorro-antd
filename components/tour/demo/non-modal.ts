import { Component, signal } from '@angular/core';

import { NzButtonComponent } from 'ng-zorro-antd/button';
import { NzTourComponent } from 'ng-zorro-antd/tour';

@Component({
  selector: 'nz-demo-tour-non-modal',
  imports: [NzButtonComponent, NzTourComponent],
  template: `
    <button nz-button type="button" class="tour-opener" (click)="open.set(true)">Begin non-modal tour</button>
    <div class="targets">
      <span #upload
        ><button nz-button type="button" (click)="uploads.update(increment)">Upload ({{ uploads() }})</button></span
      >
      <span #save><button nz-button type="button">Save</button></span>
      <span #other>
        <button nz-button type="button" (click)="otherActions.update(increment)">
          Other actions ({{ otherActions() }})
        </button>
      </span>
    </div>
    <nz-tour
      [(nzOpen)]="open"
      [nzMask]="false"
      nzType="primary"
      [nzSteps]="[
        { title: 'Upload file', description: 'Add your files here.', target: upload },
        { title: 'Save', description: 'Save your changes.', target: save },
        { title: 'Other actions', description: 'See more actions here.', target: other }
      ]"
    />
  `,
  styles: `
    .tour-opener:is(:hover, :focus, :active) {
      color: inherit;
      border-color: currentcolor;
    }

    .tour-opener:focus-visible {
      outline: 2px solid currentcolor;
      outline-offset: 2px;
    }

    .targets {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 16px;
    }
  `
})
export class NzDemoTourNonModalComponent {
  readonly open = signal(false);
  readonly uploads = signal(0);
  readonly otherActions = signal(0);
  readonly increment = (count: number): number => count + 1;
}
