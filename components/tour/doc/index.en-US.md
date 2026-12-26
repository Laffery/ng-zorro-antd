---
category: Components
type: Data Display
title: Tour
cols: 2
cover: 'https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*NMvqRZpuJfQAAAAAAAAAAAAADrJ8AQ/original'
description: A popup that walks users through a product.
---

## When To Use

Use a tour to introduce a workflow or point out features in the interface. A step without a target appears in the center of the viewport.

## API

Import `NzTourComponent` from `ng-zorro-antd/tour` and add it to the consuming component's `imports`.

### nz-tour

| Property                    | Description                                                                                                     | Type                                                      | Default                    |
| --------------------------- | --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- | -------------------------- |
| `[nzSteps]`                 | Steps in display order                                                                                          | `readonly NzTourStep[]`                                   | `[]`                       |
| `[(nzOpen)]`                | Controls whether the tour is open                                                                               | `boolean`                                                 | Uncontrolled               |
| `[nzDefaultOpen]`           | Initial open state when uncontrolled                                                                            | `boolean`                                                 | `true`                     |
| `[(nzCurrent)]`             | Controls the zero-based step index                                                                              | `number`                                                  | Uncontrolled               |
| `[nzDefaultCurrent]`        | Initial index when uncontrolled                                                                                 | `number`                                                  | `0`                        |
| `[nzType]`                  | Panel color treatment                                                                                           | `'default' \| 'primary'`                                  | `'default'`                |
| `[nzPlacement]`             | Preferred placement for targeted steps                                                                          | `NzTourPlacement`                                         | `'bottom'`                 |
| `[nzArrow]`                 | Show the arrow or point it at the target center                                                                 | `boolean \| { pointAtCenter: boolean }`                   | `true`                     |
| `[nzMask]`                  | Show the mask, optionally with a fill color and CSS styles                                                      | `boolean \| NzTourMaskOptions`                            | `true`                     |
| `[nzGap]`                   | Offset and radius of the highlight in pixels                                                                    | `NzTourGap`                                               | `{ offset: 6, radius: 2 }` |
| `[nzDisabledInteraction]`   | Prevent interaction with the highlighted target                                                                 | `boolean`                                                 | `false`                    |
| `[nzKeyboard]`              | Enable Escape and arrow key shortcuts                                                                           | `boolean`                                                 | `true`                     |
| `[nzScrollIntoViewOptions]` | Scroll clipped targets into view on entry or target change                                                      | `boolean \| ScrollIntoViewOptions`                        | `true`                     |
| `[nzClosable]`              | Configure the close button and Escape dismissal                                                                 | `NzTourClosable`                                          | `true`                     |
| `[nzCloseIcon]`             | Toggle or replace the close icon                                                                                | `boolean \| string \| TemplateRef<NzTourTemplateContext>` | `true`                     |
| `[nzAriaLabel]`             | Accessible name when a step has no title                                                                        | `string`                                                  | Localized Tour label       |
| `[nzIndicatorsRender]`      | Template for the step indicator when there is more than one step                                                | `TemplateRef<NzTourTemplateContext>`                      | Default dots               |
| `[nzActionsRender]`         | Template for the actions area                                                                                   | `TemplateRef<NzTourActionsContext>`                       | Default step buttons       |
| `[nzClassNames]`            | Classes for semantic elements, as a map or function                                                             | `NzTourSemanticValue<NzTourClassNames>`                   | —                          |
| `[nzStyles]`                | Styles for semantic elements, as a map or function                                                              | `NzTourSemanticValue<NzTourStyles>`                       | —                          |
| `[nzZIndex]`                | Stacking level of the mask and panel                                                                            | `number`                                                  | `1001`                     |
| `[nzGetPopupContainer]`     | Container resolver, called with the target or body. `false` keeps the tour inline within a positioned ancestor. | `NzTourPopupContainer`                                    | `document.body`            |
| `(nzOpenChange)`            | Emits `false` on internal dismissal                                                                             | `boolean`                                                 | —                          |
| `(nzCurrentChange)`         | Emits the destination index on internal navigation                                                              | `number`                                                  | —                          |
| `(nzChange)`                | Emits the destination index after `nzCurrentChange`                                                             | `number`                                                  | —                          |
| `(nzClose)`                 | Emits the current index after `nzOpenChange`                                                                    | `number`                                                  | —                          |
| `(nzFinish)`                | Emits after the final step closes                                                                               | `void`                                                    | —                          |

Steps outside the array bounds leave the tour hidden. Reopening resets an uncontrolled index to zero. Bind `nzCurrent` to choose the starting step on each open. Input changes update the display without emitting user action events.

Left and Right navigate within the bounds, and Escape dismisses a closable step. Arrow key shortcuts yield to editable controls. An interactive target stays in the masked tour's tab sequence. A tour mounted on the body locks page scrolling while its mask is visible.

### NzTourStep

| Property                             | Description                                                                                                          | Type                                                   |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `title`, `description`               | Step content                                                                                                         | `string \| TemplateRef<NzTourTemplateContext>`         |
| `cover`                              | Template for an image, video, or other cover content                                                                 | `TemplateRef<NzTourTemplateContext>`                   |
| `target`                             | Anchor element, element reference, or resolver returning either or an empty value                                    | `NzTourTarget`                                         |
| `placement`, `arrow`, `type`         | Override the tour's placement, arrow, or type                                                                        | `NzTourPlacement`, `NzTourArrow`, `NzTourType`         |
| `mask`, `gap`, `disabledInteraction` | Override the mask and target interaction options                                                                     | `boolean \| NzTourMaskOptions`, `NzTourGap`, `boolean` |
| `scrollIntoViewOptions`              | Override scrolling for this step. `false` disables automatic scrolling and `true` centers the target where possible. | `boolean \| ScrollIntoViewOptions`                     |
| `closable`, `closeIcon`              | Override the close control                                                                                           | `NzTourClosable`, `NzTourCloseIcon`                    |
| `onClose`                            | Replaces the close button's default behavior for this step. Escape and Finish still use tour-level dismissal.        | `() => void`                                           |
| `nextButtonProps`, `prevButtonProps` | Configure a built-in action button                                                                                   | `NzTourButtonProps`                                    |
| `classNames`, `styles`               | Add semantic classes or override semantic style properties                                                           | `NzTourClassNames`, `NzTourStyles`                     |
| `className`, `style`                 | Additional classes and styles on the panel root                                                                      | `string`, `NzTourStyle`                                |

`NzTourPlacement` accepts `center`, `top`, `topLeft`, `topRight`, `bottom`, `bottomLeft`, `bottomRight`, `left`, `leftTop`, `leftBottom`, `right`, `rightTop` and `rightBottom`. Directions are physical in both LTR and RTL.

`NzTourMaskOptions` accepts `color` and `style`. Set `NzTourGap.offset` to one number or a tuple `[horizontal, vertical]`. Set `NzTourClosable` to a boolean or `{ closeIcon?, ariaLabel? }`.

`NzTourButtonProps` accepts `children` (a string or template), `className`, `style`, `size`, `type`, `shape`, `ghost`, `danger`, `disabled`, and `onClick(event: MouseEvent)`. The button callback runs after internal navigation or the close and finish events.

### Templates and semantic styles

Tour templates receive `current` (also available as the implicit value) and `total`. The actions template also receives `defaultActions`, which can be rendered with `NgTemplateOutlet`. Semantic functions receive `{ current, total, type, step }`. Step classes append to tour classes. Step styles override individual tour style properties.

Semantic keys are `root`, `mask`, `section`, `close`, `cover`, `header`, `title`, `description`, `footer`, `indicators`, `indicator`, and `actions`. `root` classes and styles also apply to the mask, which can be customized separately with `mask`. Define custom classes in a global stylesheet when the tour is rendered under the body.
