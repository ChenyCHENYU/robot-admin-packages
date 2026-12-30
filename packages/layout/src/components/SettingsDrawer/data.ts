/**
 * SettingsDrawer - 常量数据
 */

import type { LayoutMode } from "../../types";

// 布局模式选项 - 完整的 6 种布局（含 SVG 图标，仅 UI 内部使用）
export const LAYOUT_MODE_OPTIONS = [
  {
    label: "左侧菜单",
    value: "side",
    hint: "常用菜单固定在左侧，适合频繁切换多级页面。",
    disabled: false,
    svg: `
      <rect x="0" y="0" width="16" height="48" rx="1" fill="currentColor" fill-opacity="0.9"/>
      <rect x="18" y="0" width="38" height="10" rx="1" fill="currentColor" fill-opacity="0.7"/>
      <rect x="18" y="12" width="38" height="34" rx="1" fill="currentColor" fill-opacity="0.4"/>
    `,
  },
  {
    label: "顶部菜单",
    value: "top",
    hint: "导航放在顶部，为宽表格和报表留出更多空间。",
    disabled: false,
    svg: `
      <rect x="0" y="0" width="56" height="10" rx="1" fill="currentColor" fill-opacity="0.9"/>
      <rect x="0" y="12" width="56" height="8" rx="1" fill="currentColor" fill-opacity="0.7"/>
      <rect x="0" y="22" width="56" height="24" rx="1" fill="currentColor" fill-opacity="0.4"/>
    `,
  },
  {
    label: "左侧混合",
    value: "mix",
    hint: "从左侧图标展开子菜单，适合分组较多的工作台。",
    disabled: false,
    svg: `
      <rect x="0" y="0" width="8" height="48" rx="1" fill="currentColor" fill-opacity="0.9"/>
      <rect x="10" y="0" width="14" height="48" rx="1" fill="currentColor" fill-opacity="0.7"/>
      <rect x="26" y="0" width="30" height="10" rx="1" fill="currentColor" fill-opacity="0.6"/>
      <rect x="26" y="12" width="30" height="34" rx="1" fill="currentColor" fill-opacity="0.4"/>
    `,
  },
  {
    label: "顶部混合",
    value: "mix-top",
    hint: "左侧切换业务模块，顶部展示当前模块的子菜单。",
    disabled: false,
    svg: `
      <rect x="0" y="0" width="8" height="48" rx="1" fill="currentColor" fill-opacity="0.9"/>
      <rect x="10" y="0" width="46" height="10" rx="1" fill="currentColor" fill-opacity="0.7"/>
      <rect x="10" y="12" width="46" height="34" rx="1" fill="currentColor" fill-opacity="0.4"/>
    `,
  },
  {
    label: "反转混合",
    value: "reverse-horizontal-mix",
    hint: "顶部切换业务模块，右侧保留当前模块的子菜单。",
    disabled: false,
    svg: `
      <rect x="0" y="0" width="56" height="10" rx="1" fill="currentColor" fill-opacity="0.9"/>
      <rect x="44" y="12" width="12" height="34" rx="1" fill="currentColor" fill-opacity="0.7"/>
      <rect x="0" y="12" width="42" height="34" rx="1" fill="currentColor" fill-opacity="0.4"/>
    `,
  },
  {
    label: "卡片网格",
    value: "card-layout",
    hint: "从抽屉网格挑选应用，收起后专注当前页面。",
    disabled: false,
    svg: `
      <rect x="0" y="0" width="24" height="20" rx="2" fill="currentColor" fill-opacity="0.9"/>
      <rect x="32" y="0" width="24" height="20" rx="2" fill="currentColor" fill-opacity="0.7"/>
      <rect x="0" y="24" width="24" height="20" rx="2" fill="currentColor" fill-opacity="0.6"/>
      <rect x="32" y="24" width="24" height="20" rx="2" fill="currentColor" fill-opacity="0.4"/>
    `,
  },
] satisfies Array<{
  label: string;
  value: LayoutMode;
  hint: string;
  disabled: boolean;
  svg: string;
}>;
/** 仅提供当前布局实际消费的尺寸，范围适配导航与标签的点击区域。 */
export const LAYOUT_SIZES = [
  { key: "sidebarWidth", label: "侧栏宽度", min: 180, max: 280, step: 10 },
  { key: "sidebarCollapsedWidth", label: "收起宽度", min: 56, max: 88, step: 4 },
  { key: "headerHeight", label: "顶栏高度", min: 48, max: 64, step: 4 },
  { key: "tagsViewHeight", label: "标签栏高度", min: 40, max: 56, step: 4 },
] as const;
