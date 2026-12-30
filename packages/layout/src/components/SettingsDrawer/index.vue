<!--
 * @robot-admin/layout - SettingsDrawer
 *
 * 布局配置抽屉
 * 包含外观/布局/功能三大模块，支持主题预设、布局切换、配置导入导出等
 -->
<template>
  <NDrawer
    v-model:show="visible"
    :width="`min(100vw, ${width}px)`"
    placement="right"
    :trap-focus="true"
    :block-scroll="true"
  >
    <NDrawerContent
      closable
      class="ra-settings"
      :style="{
        '--sd-surface': theme.cardColor,
        '--sd-text': theme.textColor1,
        '--sd-secondary': theme.textColor2,
        '--sd-line': theme.borderColor,
        '--sd-primary': settingsStore.primaryColor,
      }"
    >
      <template #header>
        <span class="drawer-title">
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M3 7h4m4 0h10M3 17h10m4 0h4" />
            <circle cx="9" cy="7" r="2" />
            <circle cx="15" cy="17" r="2" />
          </svg>
          布局配置
        </span>
      </template>
      <NTabs v-model:value="activeTab" type="segment" class="settings-tabs">
        <!-- 每个面板独立挂载，避免切换时继承其他面板的 DOM 属性和滚动位置。 -->
        <NTabPane key="appearance" name="appearance" class="appearance-pane">
          <template #tab>
            <button
              type="button"
              class="tab-label"
              :aria-pressed="activeTab === 'appearance'"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path
                  d="M12 3a9 9 0 1 0 0 18c3 0 1-3 1-4.5 0-1.5 2-2 4-2 3 0 4-2 4-4C21 6 17 3 12 3Z"
                />
                <path
                  d="M7.5 11h.1m3-3.5h.1m4.5 0h.1m2.3 3.2h.1"
                  stroke-width="2.7"
                />
              </svg>
              外观
            </button>
          </template>
          <div
            class="appearance-preview"
            :style="{ '--preview-radius': settingsStore.borderRadiusValue }"
          >
            <div>
              <span class="preview-caption">当前搭配</span>
              <strong>{{ currentPreset?.name ?? "自定义" }}</strong>
              <span class="preview-summary">
                {{ layoutMode?.label }} · {{ settingsStore.borderRadiusValue }}
              </span>
            </div>
            <div
              class="preview-window"
              :data-layout="settingsStore.layoutMode"
              aria-hidden="true"
            >
              <div class="preview-rail">
                <i />
                <i />
                <i />
                <i />
              </div>
              <div
                class="preview-main"
                :key="replay"
                :data-motion="replay && settingsStore.transitionName"
              >
                <div class="preview-top">
                  <i />
                  <i />
                </div>
                <div class="preview-metrics">
                  <i />
                  <i />
                  <i />
                </div>
                <svg viewBox="0 0 142 42" preserveAspectRatio="none">
                  <path
                    fill="currentColor"
                    opacity=".12"
                    d="M0 34 21 23 36 27 58 10 76 18 92 15 114 23 142 4V42H0Z"
                  />
                  <path
                    stroke="currentColor"
                    stroke-width="1.9" vector-effect="non-scaling-stroke"
                    fill="none"
                    d="M0 34 21 23 36 27 58 10 76 18 92 15 114 23 142 4"
                  />
                </svg>
              </div>
            </div>
          </div>
          <div class="settings-section">
            <div class="setting-item">
              <span>主题模式</span>
              <NRadioGroup
                :value="settingsStore.themeMode"
                aria-label="主题模式"
                name="ra-settings-mode"
                @update:value="handleThemeModeChange"
              >
                <NRadioButton value="light">浅色</NRadioButton>
                <NRadioButton value="dark">深色</NRadioButton>
                <NRadioButton value="system">自动</NRadioButton>
              </NRadioGroup>
            </div>
            <slot
              name="appearance-prepend"
              :settings="settingsStore"
              :presets="presets"
            />
          </div>
          <div class="settings-section">
            <div class="section-title">
              <span>主题色</span>
              <div class="custom-color">
                <NColorPicker
                  size="small"
                  v-model:value="settingsStore.primaryColor"
                  :show-alpha="false"
                  :modes="['hex']"
                  :swatches="COLOR_SWATCHES"
                  :actions="['confirm']"
                >
                  <template #label>
                    <button
                      type="button"
                      class="color-value"
                      aria-label="自定义主题色"
                    >
                      {{ settingsStore.primaryColor }}
                      <svg aria-hidden="true" viewBox="0 0 24 24">
                        <path d="m4 16-1 5 5-1L21 7l-4-4L4 16Zm10-10 4 4" />
                      </svg>
                    </button>
                  </template>
                </NColorPicker>
              </div>
            </div>
            <div class="preset-grid">
              <button
                v-for="preset in presets"
                :key="preset.name"
                type="button"
                class="preset-card"
                :style="{ '--swatch': preset.primaryColor }"
                :aria-pressed="currentPreset === preset"
                @click="handleApplyPreset(preset)"
              >
                <span class="swatch" aria-hidden="true"></span>
                {{ preset.name }}
              </button>
            </div>
          </div>

          <div class="settings-section">
            <div class="setting-item">
              <span>控件圆角</span>
              <NRadioGroup
                v-model:value="settingsStore.borderRadius"
                aria-label="控件圆角"
                name="ra-settings-radius"
              >
                <NRadioButton value="small"><i class="corner" aria-hidden="true" />小 (4px)</NRadioButton>
                <NRadioButton value="medium"><i class="corner" aria-hidden="true" />中 (6px)</NRadioButton>
                <NRadioButton value="large"><i class="corner" aria-hidden="true" />大 (8px)</NRadioButton>
              </NRadioGroup>
            </div>
            <div class="setting-item">
              <span>页面动画</span>
              <button
                type="button"
                class="play-motion"
                :disabled="!settingsStore.shouldEnableTransition"
                @click="previewMotion"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M7 4 20 12 7 20Z"/></svg>
                试播
              </button>
              <NSwitch
                :value="settingsStore.shouldEnableTransition"
                @update:value="toggleMotion"
                size="small"
                aria-label="启用动画"
              />
            </div>
            <NRadioGroup
              v-model:value="settingsStore.transitionType"
              aria-label="动画类型"
              name="ra-settings-motion"
              :disabled="!settingsStore.shouldEnableTransition"
              @update:value="!reducedMotion && previewMotion()"
              class="transition-group"
            >
              <NRadioButton value="fade">淡入</NRadioButton>
              <NRadioButton value="slide">滑动</NRadioButton>
              <NRadioButton value="zoom">缩放</NRadioButton>
            </NRadioGroup>
          </div>
          <slot name="appearance-append" :settings="settingsStore" />
        </NTabPane>

        <NTabPane key="layout" name="layout" class="layout-pane">
          <template #tab>
            <button
              type="button"
              class="tab-label"
              :aria-pressed="activeTab === 'layout'"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <path d="M3 9h18M10 9v11" />
              </svg>
              布局
            </button>
          </template>
          <slot name="layout-prepend" :settings="settingsStore" />
          <!-- 布局模式 -->
          <div class="settings-section">
            <div class="section-title">布局模式</div>
            <p class="mode-hint">{{ layoutMode?.hint }}</p>
            <div class="layout-grid">
              <button
                v-for="mode in LAYOUT_MODE_OPTIONS"
                :key="mode.value"
                type="button"
                class="layout-item"
                :disabled="mode.disabled"
                :aria-pressed="settingsStore.layoutMode === mode.value"
                @click="settingsStore.layoutMode = mode.value"
              >
                <svg class="layout-svg" viewBox="0 0 56 48" aria-hidden="true">
                  <g v-html="mode.svg"></g>
                </svg>
                {{ mode.label }}
                <span v-if="mode.disabled">敬请期待</span>
              </button>
            </div>
          </div>

          <slot name="layout-after-mode" :settings="settingsStore" />

          <div
            v-if="sideMenu"
            class="settings-section menu-expand-section setting-item"
            data-menu-expand-mode="built-in"
          >
            <span>菜单展开方式</span>
            <NRadioGroup
              v-model:value="settingsStore.menuExpandMode"
              aria-label="菜单展开方式"
              name="ra-settings-expand"
            >
              <NRadioButton value="inline">传统展开</NRadioButton>
              <NRadioButton value="panel">右侧面板</NRadioButton>
            </NRadioGroup>
          </div>

          <!-- 界面元素 -->
          <div class="settings-section">
            <div class="section-title">界面元素</div>
            <div class="element-grid">
            <div v-if="fullHeader" class="setting-item">
              <span>显示面包屑</span>
              <NSwitch
                v-model:value="settingsStore.showBreadcrumb"
                size="small"
                aria-label="显示面包屑"
              />
            </div>
            <div v-if="fullHeader" class="setting-item">
              <span>显示面包屑图标</span>
              <NSwitch
                v-model:value="settingsStore.showBreadcrumbIcon"
                size="small"
                aria-label="显示面包屑图标"
                :disabled="!settingsStore.showBreadcrumb"
              />
            </div>
            <div class="setting-item">
              <span>显示标签页</span>
              <NSwitch
                v-model:value="settingsStore.showTagsView"
                size="small"
                aria-label="显示标签页"
              />
            </div>
            <div class="setting-item">
              <span>显示页脚</span>
              <NSwitch
                v-model:value="settingsStore.showFooter"
                size="small"
                aria-label="显示页脚"
              />
            </div>
            </div>
          </div>

          <div v-if="sizes.length" class="settings-section">
            <div class="section-title">尺寸调整</div>
            <div v-for="size in sizes" :key="size.key" class="slider-item">
              <span>{{ size.label }}</span>
              <NSlider
                v-model:value="settingsStore[size.key]"
                :aria-label="size.label"
                :min="size.min"
                :max="size.max"
                :step="size.step"
              />
              <span class="slider-value">{{ settingsStore[size.key] }} px</span>
            </div>
          </div>

          <slot name="layout-append" :settings="settingsStore" />
        </NTabPane>

        <!-- 功能 Tab -->
        <NTabPane key="features" name="features" class="features-pane">
          <template #tab>
            <button
              type="button"
              class="tab-label"
              :aria-pressed="activeTab === 'features'"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path
                  d="M14 4a6 6 0 0 0-7 7L3 16a3 3 0 0 0 5 4l5-5a6 6 0 0 0 7-7l-4 4-4-4 2-4Z"
                />
              </svg>
              功能
            </button>
          </template>
          <slot name="features-prepend" :settings="settingsStore" />
          <!-- 显示辅助 -->
          <div class="settings-section">
            <div class="section-title">显示辅助</div>
            <div class="setting-item">
              <div class="setting-label">
                <span>灰色模式</span>
                <span class="setting-desc">将页面转换为黑白显示</span>
              </div>
              <NSwitch
                v-model:value="grayMode"
                size="small"
                aria-label="灰色模式"
              />
            </div>
            <div class="setting-item">
              <div class="setting-label">
                <span>色弱模式</span>
                <span class="setting-desc">反转部分色彩，可按需开启</span>
              </div>
              <NSwitch
                v-model:value="colorWeakMode"
                size="small"
                aria-label="色弱模式"
              />
            </div>
            <div class="setting-item">
              <div class="setting-label">
                <span>启用水印</span>
                <span class="setting-desc">在页面上叠加自定义文字</span>
              </div>
              <NSwitch
                v-model:value="watermarkEnabled"
                size="small"
                aria-label="启用水印"
              />
            </div>
            <div v-if="watermarkEnabled" class="more-options">
              <NInput
                v-model:value="watermarkText"
                placeholder="请输入水印内容"
                aria-label="水印内容"
                size="small"
              />
            </div>
          </div>

          <!-- 配置管理 -->
          <div class="settings-section">
            <div class="section-title">配置管理
              <button type="button" class="copy-action" @click="copyConfig">
                <svg aria-hidden="true" viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M5 16H4a1 1 0 0 1-1-1V4c0-.6.4-1 1-1h10c.6 0 1 .4 1 1v1" /></svg>
                复制配置
              </button>
            </div>
            <p class="setting-desc">复制或导出为 JSON，包含布局、外观与水印内容。</p>
            <div class="action-buttons-grid">
              <NButton secondary @click="handleExportConfig">
                <template #icon>
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    <path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5" />
                  </svg>
                </template>
                导出配置
              </NButton>
              <NButton secondary @click="handleImportConfig">
                <template #icon>
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    <path d="M12 15V3M7 8l5-5 5 5M4 15v5h16v-5" />
                  </svg>
                </template>
                导入配置
              </NButton>
            </div>
          </div>
          <!-- 缓存管理 -->
          <div class="settings-section">
            <div class="section-title">页面维护</div>
            <div class="action-buttons-grid">
              <NButton secondary @click="handleClearCache">
                <template #icon>
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    <path
                      d="M3 6h13M7 6V3h5v3M5 6l1 14h7l1-14M17 10h5m-5 4h4m-4 4h3"
                    />
                  </svg>
                </template>
                清除缓存
              </NButton>
              <NButton secondary @click="handleReload">
                <template #icon>
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    <path d="M20 4v6h-6M20 10a8 8 0 1 0 0 5" />
                  </svg>
                </template>
                重新加载
              </NButton>
            </div>
          </div>

          <!-- 系统信息 -->
          <div class="settings-section">
            <div class="section-title">系统信息</div>
            <dl class="system-info">
              <dt>运行环境</dt>
              <dd>{{ systemInfo.browser }} · {{ systemInfo.os }}</dd>
              <dt>屏幕分辨率</dt>
              <dd>{{ systemInfo.resolution }} · {{ systemInfo.pixelRatio }}</dd>
              <dt>语言与时区</dt>
              <dd>{{ systemInfo.language }} · {{ systemInfo.timezone }}</dd>
            </dl>
          </div>
          <slot name="features-append" :settings="settingsStore" />
        </NTabPane>
      </NTabs>
      <template #footer>
        <template v-if="activeTab === 'features'">
          <NButton
              type="error"
              text
              size="small"
              @click="handleReset"
            >
              <template #icon>
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d="M3 5v6h6M4 10a8 8 0 1 1 2 8" />
                </svg>
              </template>
              重置所有配置
            </NButton>
        </template>
        <template v-else>
        <button
          type="button"
          class="restore"
          @click="
            activeTab === 'appearance'
              ? handleResetAppearance()
              : handleResetLayout()
          "
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M3 5v6h6M4 10a8 8 0 1 1 2 8" />
          </svg>
          {{
            activeTab === "appearance" ? "恢复外观默认设置" : "恢复布局默认设置"
          }}
        </button>
        </template>
        <span class="live-indicator">即时预览</span>
      </template>
    </NDrawerContent>
  </NDrawer>
</template>

<script setup lang="ts">
import { computed, ref, inject } from "vue";
import {
  NDrawer,
  NDrawerContent,
  NTabs,
  NTabPane,
  NRadioGroup,
  NRadioButton,
  NColorPicker,
  NSwitch,
  NButton,
  NSlider,
  NInput,
  useThemeVars,
  useMessage,
  useDialog,
} from "naive-ui";
import {
  useSettingsStore,
  type SettingsStoreInstance,
} from "../../stores/settings";
import {
  LayoutActionUnavailableError,
  useSettingsController,
} from "../../composables/useSettingsController";
import { LAYOUT_SETTINGS_KEY } from "../../composables/useLayoutContext";
import { COLOR_SWATCHES, THEME_PRESETS } from "../../constants";
import { LAYOUT_MODE_OPTIONS, LAYOUT_SIZES } from "./data";
import type {
  SettingsDrawerActions,
  ThemeMode,
  ThemePreset,
} from "../../types";

defineOptions({ name: "SettingsDrawer" });
const emit = defineEmits<{ resetAppearance: [] }>();

const props = withDefaults(
  defineProps<{
    /** 抽屉宽度，默认 380px */
    width?: number;
    /** 替换抽屉色板，宿主可按需合并内置 THEME_PRESETS。 */
    presets?: readonly ThemePreset[];
    /** 显式设置 Store；优先级高于 setupLayout 注入和默认 Store */
    store?: SettingsStoreInstance;
    /** 由宿主实现的缓存清理、页面刷新等高副作用操作 */
    actions?: SettingsDrawerActions;
    /** 导入文件最大字节数，默认 1 MiB */
    maxImportBytes?: number;
  }>(),
  {
    width: 380,
    presets: () => THEME_PRESETS,
    maxImportBytes: 1024 * 1024,
  },
);

const message = useMessage();
const dialog = useDialog();
const injectedSettingsStore = inject(LAYOUT_SETTINGS_KEY, null);
const settingsStore =
  props.store ?? injectedSettingsStore ?? useSettingsStore();
const visible = defineModel<boolean>("show", { default: false });
const activeTab = ref("appearance");
const settingsController = useSettingsController({
  store: settingsStore,
  actions: props.actions,
  maxImportBytes: props.maxImportBytes,
  onVisualEffectError: (text) => message.error(text),
});
const { colorWeakMode, grayMode, systemInfo, watermarkEnabled, watermarkText } =
  settingsController;

const theme = useThemeVars();
const currentPreset = computed(() =>
  props.presets.find(
    (preset) =>
      preset.primaryColor.toLowerCase() ===
      settingsStore.primaryColor.toLowerCase(),
  ),
);
const layoutMode = computed(
  () =>
    LAYOUT_MODE_OPTIONS.find((mode) => mode.value === settingsStore.layoutMode)
      ,
);

const sideMenu = computed(() => settingsStore.layoutMode === "side");
// 这两种布局使用完整页头，其余布局只使用头部操作区。
const fullHeader = computed(() => sideMenu.value || settingsStore.layoutMode === "mix");
const sizes = computed(() => LAYOUT_SIZES.filter(({key}) => {
  if (key === "tagsViewHeight") return settingsStore.showTagsView;
  if (key === "headerHeight") return fullHeader.value;
  return sideMenu.value;
}));

// 兼容旧配置的 none。关闭只暂停，重新打开保留原先选择。
function toggleMotion(enabled: boolean) {
  if (enabled && settingsStore.transitionType === "none") {
    const fallback = settingsStore.defaults.transitionType;
    settingsStore.transitionType = fallback === "none" ? "slide" : fallback;
  }
  settingsStore.enableTransition = enabled;
}

// 跟随系统减少动效偏好，仍允许用户主动试播。
const reducedMotion = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const replay = ref(0);
function previewMotion() {
  replay.value++;
}

const handleApplyPreset = async (preset: ThemePreset) => {
  try {
    await settingsController.applyPreset(preset);
  } catch {
    message.error("应用主题方案失败");
  }
};

const handleThemeModeChange = async (mode: ThemeMode) => {
  try {
    await settingsController.updateThemeMode(mode);
  } catch {
    message.error("主题模式切换失败");
  }
};

/**
 * 恢复外观默认设置
 */
const handleResetAppearance = async () => {
  try {
    await settingsController.resetAppearance();
    emit("resetAppearance");
    message.success("已恢复外观默认设置");
  } catch {
    message.error("恢复外观默认设置失败");
  }
};

/**
 * 恢复布局默认设置
 */
const handleResetLayout = () => {
  settingsController.resetLayout();
  message.success("已恢复布局默认设置");
};

/**
 * 重置配置
 */
const handleReset = () => {
  dialog.warning({
    title: "确认重置",
    content: "将恢复外观与布局默认值，关闭自定义水印并还原显示辅助。建议先导出当前配置。",
    positiveText: "确认",
    negativeText: "取消",
    onPositiveClick: async () => {
      try {
        await settingsController.resetAll();
        emit("resetAppearance");
        message.success("已恢复默认配置");
      } catch {
        message.error("恢复默认配置失败");
      }
    },
  });
};

/**
 * 清除缓存
 */
const handleClearCache = () => {
  dialog.warning({
    title: "确认清除",
    content: "确认清除应用缓存吗？",
    positiveText: "确认",
    negativeText: "取消",
    onPositiveClick: async () => {
      try {
        await settingsController.clearCache();
        message.success("缓存已清除");
      } catch (error) {
        if (error instanceof LayoutActionUnavailableError) {
          message.warning("宿主应用未配置可安全清理的缓存");
          return;
        }
        message.error("缓存清除失败");
      }
    },
  });
};

/**
 * 重新加载页面
 */
const handleReload = () => {
  settingsController.reloadPage();
};

async function copyConfig() {
  try {
    await navigator.clipboard.writeText(JSON.stringify(settingsController.createExportConfig(), null, 2));
    message.success("配置已复制");
  } catch {
    message.warning("无法写入剪贴板，请使用导出配置");
  }
}

/**
 * 导出配置
 */
const handleExportConfig = () => {
  if (settingsController.downloadConfig()) message.success("配置已导出");
  else message.error("当前环境不支持配置导出");
};

/**
 * 导入配置
 */
const handleImportConfig = () => {
  if (typeof document === "undefined") return;
  const input = document.createElement("input");
  input.type = "file";
  input.accept = "application/json";
  input.onchange = async (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;

    try {
      await settingsController.importFile(file);
      message.success("配置已导入");
    } catch (error) {
      message.error("配置文件格式错误");
    }
  };
  input.click();
};
</script>

<style scoped lang="scss">
@use "../../styles/settings.scss" as *;
</style>
