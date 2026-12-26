import { Component, computed, signal } from '@angular/core';

import { NzButtonComponent } from 'ng-zorro-antd/button';
import { NzTourComponent, NzTourGap } from 'ng-zorro-antd/tour';

@Component({
  selector: 'nz-demo-tour-gap',
  imports: [NzButtonComponent, NzTourComponent],
  template: `
    <div #target class="targets">
      <button nz-button type="button" (click)="open.set(true)">Begin tour</button>
      <label
        >Corner radius
        <input #corner type="range" min="0" max="24" [value]="radius()" (input)="radius.set(corner.valueAsNumber)"
      /></label>
      <label
        ><input type="checkbox" [checked]="independent()" (change)="independent.set(!independent())" /> Separate
        axes</label
      >
      @if (independent()) {
        <label
          >Horizontal offset
          <input #x type="range" min="0" max="30" [value]="offsetX()" (input)="offsetX.set(x.valueAsNumber)"
        /></label>
        <label
          >Vertical offset
          <input #y type="range" min="0" max="30" [value]="offsetY()" (input)="offsetY.set(y.valueAsNumber)"
        /></label>
      } @else {
        <label
          >Offset <input #xy type="range" min="0" max="30" [value]="offset()" (input)="offset.set(xy.valueAsNumber)"
        /></label>
      }
    </div>
    <nz-tour
      [(nzOpen)]="open"
      [nzGap]="gap()"
      [nzSteps]="[
        { title: 'Highlight area', description: 'Adjust the controls while the tour is open.', target: target }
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
    .targets {
      flex-direction: column;
      align-items: start;
      margin-inline: 12px;
    }
    label {
      display: flex;
      gap: 8px;
      align-items: center;
    }
  `
})
export class NzDemoTourGapComponent {
  readonly open = signal(false);
  readonly independent = signal(true);
  readonly radius = signal(8);
  readonly offset = signal(6);
  readonly offsetX = signal(12);
  readonly offsetY = signal(4);
  readonly gap = computed<NzTourGap>(() => ({
    radius: this.radius(),
    offset: this.independent() ? [this.offsetX(), this.offsetY()] : this.offset()
  }));
}
