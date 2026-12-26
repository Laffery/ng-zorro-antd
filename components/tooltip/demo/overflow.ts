import { Component } from '@angular/core';

import { NzTableModule } from 'ng-zorro-antd/table';
import { NzTooltipModule } from 'ng-zorro-antd/tooltip';

@Component({
  selector: 'nz-demo-tooltip-overflow',
  imports: [NzTableModule, NzTooltipModule],
  template: `
    @for (example of examples; track example.style) {
      <p
        #tip="nzTooltip"
        [class]="example.style"
        tabindex="0"
        nz-tooltip
        nzTooltipTriggerWhenOverflow
        [nzTooltipTitle]="example.text"
        (focus)="tip.show()"
        (blur)="tip.hide()"
      >
        {{ example.text }}
      </p>
    }

    <nz-table nzTableLayout="fixed" nzSize="small" [nzData]="titles" [nzShowPagination]="false">
      <thead>
        <tr>
          <th scope="col">Article title</th>
        </tr>
      </thead>
      <tbody>
        @for (title of titles; track title) {
          <tr>
            <td
              #tip="nzTooltip"
              tabindex="0"
              nzEllipsis
              nz-tooltip
              nzTooltipTriggerWhenOverflow
              [nzTooltipTitle]="title"
              (focus)="tip.show()"
              (blur)="tip.hide()"
            >
              {{ title }}
            </td>
          </tr>
        }
      </tbody>
    </nz-table>
  `,
  styles: `
    :host {
      display: block;
      max-width: 18rem;
    }

    .single-line {
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }

    .multi-line {
      display: -webkit-box;
      overflow: hidden;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
    }

    :focus-visible {
      outline: 2px solid currentColor;
      outline-offset: -2px;
    }
  `
})
export class NzDemoTooltipOverflowComponent {
  readonly examples = [
    { style: 'single-line', text: 'This single line ends with an ellipsis when the text is too long.' },
    {
      style: 'multi-line',
      text: 'This paragraph displays up to two lines. Hover over it or focus it with the Tab key to read the full text in a tooltip.'
    }
  ];
  readonly titles = ['Getting started', 'How to display long article titles in a table with limited space'];
}
