import { NgTemplateOutlet } from '@angular/common';
import { Component, signal } from '@angular/core';

import { NzButtonComponent } from 'ng-zorro-antd/button';
import { NzTourComponent } from 'ng-zorro-antd/tour';

@Component({
  selector: 'nz-demo-tour-actions-render',
  imports: [NzButtonComponent, NzTourComponent, NgTemplateOutlet],
  template: `
    <button nz-button type="button" (click)="open.set(true)">Begin tour</button>
    <div class="targets">
      <span #upload><button nz-button type="button">Upload</button></span>
      <span #save><button nz-button type="button">Save</button></span>
      <span #other><button nz-button type="button">Other actions</button></span>
    </div>
    <ng-template #actions let-current="current" let-total="total" let-defaultActions="defaultActions">
      @if (current < total - 1) {
        <button nz-button nzSize="small" type="button" (click)="open.set(false)">Skip tour</button>
      }
      <ng-container *ngTemplateOutlet="defaultActions" />
    </ng-template>
    <nz-tour
      [(nzOpen)]="open"
      [nzActionsRender]="actions"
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
export class NzDemoTourActionsRenderComponent {
  readonly open = signal(false);
}
