import { Component, ElementRef, signal, viewChild } from '@angular/core';

import { NzButtonComponent } from 'ng-zorro-antd/button';
import { NzTourComponent } from 'ng-zorro-antd/tour';

@Component({
  selector: 'nz-demo-tour-placement',
  imports: [NzButtonComponent, NzTourComponent],
  template: `
    <div class="targets">
      <button #target nz-button type="button" (click)="open.set(true)">Begin tour</button>
    </div>
    <nz-tour
      [(nzOpen)]="open"
      [nzSteps]="[
        { title: 'Center', description: 'A step without a target is centered in the viewport.' },
        {
          title: 'Right',
          description: 'This step prefers the right side of the button.',
          target: resolveTarget,
          placement: 'right'
        },
        {
          title: 'Top',
          description: 'The arrow points to the center of the button.',
          target: resolveTarget,
          placement: 'topLeft',
          arrow: { pointAtCenter: true }
        }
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
export class NzDemoTourPlacementComponent {
  readonly open = signal(false);
  private readonly target = viewChild<unknown, ElementRef<HTMLButtonElement>>('target', { read: ElementRef });
  readonly resolveTarget = (): HTMLButtonElement | undefined => this.target()?.nativeElement;
}
