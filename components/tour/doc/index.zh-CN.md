---
category: Components
subtitle: 漫游式引导
type: 数据展示
title: Tour
cols: 2
cover: 'https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*NMvqRZpuJfQAAAAAAAAAAAAADrJ8AQ/original'
description: 用浮层逐步引导用户使用产品。
---

## 何时使用

适用于介绍操作流程或提示页面里的功能。步骤没有目标元素时，引导卡片居中显示。

## API

从 `ng-zorro-antd/tour` 导入 `NzTourComponent`，并将其添加到使用方组件的 `imports`。

### nz-tour

| 属性                        | 说明                                                                     | 类型                                                      | 默认值                     |
| --------------------------- | ------------------------------------------------------------------------ | --------------------------------------------------------- | -------------------------- |
| `[nzSteps]`                 | 按显示顺序排列的步骤                                                     | `readonly NzTourStep[]`                                   | `[]`                       |
| `[(nzOpen)]`                | 控制引导是否打开                                                         | `boolean`                                                 | 非受控                     |
| `[nzDefaultOpen]`           | 非受控时的初始打开状态                                                   | `boolean`                                                 | `true`                     |
| `[(nzCurrent)]`             | 控制当前索引，从零开始                                                   | `number`                                                  | 非受控                     |
| `[nzDefaultCurrent]`        | 非受控时的初始索引                                                       | `number`                                                  | `0`                        |
| `[nzType]`                  | 引导卡片的配色                                                           | `'default' \| 'primary'`                                  | `'default'`                |
| `[nzPlacement]`             | 有目标时卡片的首选位置                                                   | `NzTourPlacement`                                         | `'bottom'`                 |
| `[nzArrow]`                 | 显示箭头或指定箭头指向目标中心                                           | `boolean \| { pointAtCenter: boolean }`                   | `true`                     |
| `[nzMask]`                  | 显示遮罩，或配置遮罩颜色和 CSS 样式                                      | `boolean \| NzTourMaskOptions`                            | `true`                     |
| `[nzGap]`                   | 高亮区域的间距和圆角，单位为像素                                         | `NzTourGap`                                               | `{ offset: 6, radius: 2 }` |
| `[nzDisabledInteraction]`   | 禁止与高亮目标交互                                                       | `boolean`                                                 | `false`                    |
| `[nzKeyboard]`              | 启用 Esc 和左右方向键快捷操作                                            | `boolean`                                                 | `true`                     |
| `[nzScrollIntoViewOptions]` | 步骤或目标变化时，将超出可见区域的目标滚动到视野内                       | `boolean \| ScrollIntoViewOptions`                        | `true`                     |
| `[nzClosable]`              | 配置关闭按钮和 Esc 关闭行为                                              | `NzTourClosable`                                          | `true`                     |
| `[nzCloseIcon]`             | 开关或自定义关闭图标                                                     | `boolean \| string \| TemplateRef<NzTourTemplateContext>` | `true`                     |
| `[nzAriaLabel]`             | 当前步骤没有标题时的可访问名称                                           | `string`                                                  | 本地化的引导名称           |
| `[nzIndicatorsRender]`      | 多步骤时自定义指示器                                                     | `TemplateRef<NzTourTemplateContext>`                      | 圆点指示器                 |
| `[nzActionsRender]`         | 自定义操作区                                                             | `TemplateRef<NzTourActionsContext>`                       | 默认步骤按钮               |
| `[nzClassNames]`            | 语义节点的样式类，支持对象或函数                                         | `NzTourSemanticValue<NzTourClassNames>`                   | —                          |
| `[nzStyles]`                | 语义节点的行内样式，支持对象或函数                                       | `NzTourSemanticValue<NzTourStyles>`                       | —                          |
| `[nzZIndex]`                | 遮罩和卡片的层级                                                         | `number`                                                  | `1001`                     |
| `[nzGetPopupContainer]`     | 返回浮层容器，参数为目标元素或 body。设为 `false` 时在定位祖先内联渲染。 | `NzTourPopupContainer`                                    | `document.body`            |
| `(nzOpenChange)`            | 内部关闭时发出 `false`                                                   | `boolean`                                                 | —                          |
| `(nzCurrentChange)`         | 内部切步时发出新索引                                                     | `number`                                                  | —                          |
| `(nzChange)`                | 在 `nzCurrentChange` 后发出新索引                                        | `number`                                                  | —                          |
| `(nzClose)`                 | 在 `nzOpenChange` 后发出关闭时的索引                                     | `number`                                                  | —                          |
| `(nzFinish)`                | 完成最后一步时，在关闭事件之后发出                                       | `void`                                                    | —                          |

索引超出步骤数组范围时隐藏浮层。重新打开会把非受控索引恢复为第 0 步。需要从指定步骤打开时可绑定 `nzCurrent`。外部输入变化会更新界面。

左右方向键在有效步骤之间导航，Esc 关闭允许关闭的步骤。编辑控件保留左右方向键。带遮罩时，允许交互的目标仍可通过 Tab 到达。浮层挂载到 body 时，显示遮罩期间锁定页面滚动。

### NzTourStep

| 属性                                 | 说明                                                                        | 类型                                                   |
| ------------------------------------ | --------------------------------------------------------------------------- | ------------------------------------------------------ |
| `title`、`description`               | 步骤标题和描述                                                              | `string \| TemplateRef<NzTourTemplateContext>`         |
| `cover`                              | 展示图片、视频等封面内容的模板                                              | `TemplateRef<NzTourTemplateContext>`                   |
| `target`                             | DOM 元素、元素引用，或返回这些值及空值的函数                                | `NzTourTarget`                                         |
| `placement`、`arrow`、`type`         | 覆盖全局的卡片位置、箭头和配色                                              | `NzTourPlacement`、`NzTourArrow`、`NzTourType`         |
| `mask`、`gap`、`disabledInteraction` | 覆盖遮罩和高亮目标交互配置                                                  | `boolean \| NzTourMaskOptions`、`NzTourGap`、`boolean` |
| `scrollIntoViewOptions`              | 覆盖滚动选项。设为 `false` 关闭自动滚动，设为 `true` 尽量将目标滚动到中间。 | `boolean \| ScrollIntoViewOptions`                     |
| `closable`、`closeIcon`              | 覆盖关闭控件                                                                | `NzTourClosable`、`NzTourCloseIcon`                    |
| `onClose`                            | 接管本步关闭按钮的处理。Esc 和完成仍走 Tour 的关闭流程。                    | `() => void`                                           |
| `nextButtonProps`、`prevButtonProps` | 配置默认步骤按钮                                                            | `NzTourButtonProps`                                    |
| `classNames`、`styles`               | 追加语义类或覆盖对应的样式属性                                              | `NzTourClassNames`、`NzTourStyles`                     |
| `className`、`style`                 | 为卡片根节点追加类名和样式                                                  | `string`、`NzTourStyle`                                |

`NzTourPlacement` 支持 `center`、`top`、`topLeft`、`topRight`、`bottom`、`bottomLeft`、`bottomRight`、`left`、`leftTop`、`leftBottom`、`right`、`rightTop` 和 `rightBottom`。LTR 和 RTL 使用相同的物理方向。

`NzTourMaskOptions` 支持 `color` 和 `style`。 `NzTourGap.offset` 可设为统一值或 `[水平, 垂直]`。 `NzTourClosable` 支持布尔值和 `{ closeIcon?, ariaLabel? }`。

`NzTourButtonProps` 支持 `children`（字符串或模板）、`className`、`style`、`size`、`type`、`shape`、`ghost`、`danger`、`disabled` 和 `onClick(event: MouseEvent)`。按钮回调在内部切步或关闭、完成事件之后执行。

### 模板与语义样式

模板上下文提供 `current`（也可用作隐式值）和 `total`。操作区模板还提供 `defaultActions`，可通过 `NgTemplateOutlet` 渲染。语义函数接收 `{ current, total, type, step }`，步骤类名追加至全局类名，步骤样式逐项覆盖全局样式。

语义名称为 `root`、`mask`、`section`、`close`、`cover`、`header`、`title`、`description`、`footer`、`indicators`、`indicator` 和 `actions`。遮罩也继承 `root` 的类名和样式，可通过 `mask` 单独配置。浮层挂载到 body 时，请将自定义类写在全局样式中。
