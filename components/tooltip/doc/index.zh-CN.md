---
category: Components
subtitle: 文字提示
type: 数据展示
title: Tooltip
cover: 'https://gw.alipayobjects.com/zos/alicdn/Vyyeu8jq2/Tooltp.svg'
description: 简单的文字提示气泡框。
---

## 何时使用

鼠标移入则显示提示，移出消失，气泡浮层不承载复杂文本和操作。

可用来代替系统默认的 `title` 提示，提供一个`按钮/文字/操作`的文案解释。

## API

### [nz-tooltip]

| 参数                             | 说明                                                                       | 类型                                                                                                                                                                              | 默认值    |
| -------------------------------- | -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| `[nzTooltipArrowPointAtCenter]`  | 箭头指向锚点的中心                                                         | `boolean`                                                                                                                                                                         | `false`   |
| `[nzTooltipTitle]`               | 提示文字                                                                   | `string \| TemplateRef<void>`                                                                                                                                                     | -         |
| `[nzTooltipTitleContext]`        | 提示文字模板上下文                                                         | `object`                                                                                                                                                                          | -         |
| `[nzTooltipTrigger]`             | 触发行为，可选 `'click' \| 'focus' \| 'hover'`，为 `null` 时不响应光标事件 | `'click' \| 'focus' \| 'hover' \| null`                                                                                                                                           | `'hover'` |
| `[nzTooltipTriggerWhenOverflow]` | 仅在宿主元素的内容溢出时显示提示                                           | `boolean`                                                                                                                                                                         | `false`   |
| `[nzTooltipPlacement]`           | 气泡框位置                                                                 | `'top' \| 'left' \| 'right' \| 'bottom' \| 'topLeft' \| 'topRight' \| 'bottomLeft' \| 'bottomRight' \| 'leftTop' \| 'leftBottom' \| 'rightTop' \| 'rightBottom' \| Array<string>` | `'top'`   |
| `[nzTooltipColor]`               | 背景颜色                                                                   | `string`                                                                                                                                                                          | -         |
| `[nzTooltipOrigin]`              | 气泡框定位元素                                                             | `ElementRef`                                                                                                                                                                      | -         |
| `[nzTooltipVisible]`             | 显示隐藏气泡框                                                             | `boolean`                                                                                                                                                                         | `false`   |
| `(nzTooltipVisibleChange)`       | 显示隐藏的事件                                                             | `EventEmitter<boolean>`                                                                                                                                                           | -         |
| `[nzTooltipMouseEnterDelay]`     | 鼠标移入后延时多少才显示 Tooltip，单位：秒                                 | `number`                                                                                                                                                                          | `0.15`    |
| `[nzTooltipMouseLeaveDelay]`     | 鼠标移出后延时多少才隐藏 Tooltip，单位：秒                                 | `number`                                                                                                                                                                          | `0.1`     |
| `[nzTooltipOverlayClassName]`    | 卡片类名                                                                   | `string`                                                                                                                                                                          | -         |
| `[nzTooltipOverlayStyle]`        | 卡片样式                                                                   | `object`                                                                                                                                                                          | -         |

开启 `nzTooltipTriggerWhenOverflow` 后，只有在宿主元素的单行文字（`white-space: nowrap`）或多行文字（`-webkit-line-clamp`）被截断时，配置的触发方式和 `show()` 才会显示提示。元素尺寸或文字变化后，如果文字能完整显示，提示会自动收起。

将 `nzTooltipVisible` 设为 `true` 时也会检查是否溢出。如果内容未溢出，`nzTooltipVisibleChange` 会发出一次 `false`。此时悬停不会触发该事件。

请将 `nz-tooltip` 添加到实际截断文字的元素上。对于表格固定列，这个元素可能在单元格内部。使用 `nzEllipsis` 或自定义 CSS 设置截断样式，并通过 `nzTooltipTitle` 或 `[nz-tooltip]` 提供提示内容。指令不会自动读取宿主文字。

### 共同的 API

以下 API 为 `nz-tooltip`、`nz-popconfirm`、`nz-popover` 共享的 API。

| 方法               | 说明     |
| ------------------ | -------- |
| `show()`           | 打开     |
| `hide()`           | 隐藏     |
| `updatePosition()` | 调整位置 |

## 注意

请确保 `[nz-tooltip]` 元素能接受 `onMouseEnter`、`onMouseLeave`、`onFocus`、`onClick` 事件。

## FAQ

### Q：滚动时浮层元素没有跟随滚动位置

默认情况下，浮层元素使用 `body` 作为滚动容器，如果使用了其他滚动容器，在自定义滚动容器元素上添加 [CdkScrollable](https://material.angular.dev/cdk/scrolling/api#CdkScrollable) 指令。
注意：您需要从 `@angular/cdk/scrolling` 导入 `CdkScrollable` 指令或 `ScrollingModule` 模块。
