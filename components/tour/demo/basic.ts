import { Component, signal } from '@angular/core';

import { NzButtonComponent } from 'ng-zorro-antd/button';
import { NzTourComponent } from 'ng-zorro-antd/tour';

@Component({
  selector: 'nz-demo-tour-basic',
  imports: [NzButtonComponent, NzTourComponent],
  template: `
    <button nz-button type="button" (click)="open.set(true)">Begin tour</button>
    <div class="targets">
      <span #upload><button nz-button type="button">Upload</button></span>
      <span #save><button nz-button type="button">Save</button></span>
      <span #other><button nz-button type="button">Other actions</button></span>
    </div>
    <ng-template #cover>
      <div class="cover">
        <div class="file"><strong>project-notes.pdf</strong><span>Ready to upload</span></div>
      </div>
    </ng-template>
    <nz-tour
      [(nzOpen)]="open"
      [nzSteps]="[
        { title: 'Upload file', description: 'Add your files here.', target: upload, cover: cover },
        { title: 'Save', description: 'Save your changes.', target: save },
        { title: 'Other actions', description: 'See more actions here.', target: other, placement: 'top' }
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
    .cover {
      background: #e6f4ff;
      color: #123250;
      padding: 18px;
      border-radius: 6px;
    }
    .file {
      display: grid;
      gap: 4px;
      border: 1px dashed #48739d;
      border-radius: 4px;
      padding: 12px;
    }
  `
})
export class NzDemoTourBasicComponent {
  readonly open = signal(false);
}
