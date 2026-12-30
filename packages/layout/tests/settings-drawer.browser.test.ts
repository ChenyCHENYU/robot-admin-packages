// @vitest-environment happy-dom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { defineComponent, h, nextTick } from "vue";
import { createPinia } from "pinia";
import { NDialogProvider, NMessageProvider } from "naive-ui";
import SettingsDrawer from "../src/components/SettingsDrawer/index.vue";
import { createSettingsStore } from "../src/stores/settings";
import type {
  SettingsDrawerActions,
  SettingsStoreOptions,
  ThemePreset,
} from "../src/types";

const wrappers: VueWrapper[] = [];

function findButton(text: string): HTMLButtonElement {
  const button = [...document.body.querySelectorAll("button")].find((item) =>
    item.textContent?.includes(text),
  );
  if (!(button instanceof HTMLButtonElement)) {
    throw new Error(`未找到按钮：${text}`);
  }
  return button;
}

async function openTab(label: string) {
  const tab = [...document.body.querySelectorAll(".n-tabs-tab")].find((item) =>
    item.textContent?.includes(label),
  );
  if (!(tab instanceof HTMLElement)) {
    throw new Error("未找到页签 " + label);
  }
  tab.click();
  await nextTick();
  await flushPromises();
}

function mountDrawer({
  actions,
  presets,
  storeOptions = {},
}: {
  actions?: SettingsDrawerActions;
  presets?: ThemePreset[];
  storeOptions?: SettingsStoreOptions;
} = {}) {
  const pinia = createPinia();
  const store = createSettingsStore({
    id: `settings-drawer-${Math.random()}`,
    syncCssVariables: false,
    ...storeOptions,
  })(pinia);
  const Host = defineComponent({
    setup() {
      return () =>
        h(NDialogProvider, null, {
          default: () =>
            h(NMessageProvider, null, {
              default: () =>
                h(SettingsDrawer, {
                  show: true,
                  store,
                  actions,
                  presets,
                }),
            }),
        });
    },
  });
  const wrapper = mount(Host, {
    attachTo: document.body,
    global: { plugins: [pinia] },
  });
  wrappers.push(wrapper);
  return { wrapper, store };
}

async function confirmDialog() {
  await nextTick();
  await flushPromises();
  findButton("确认").click();
  await flushPromises();
}

beforeEach(() => {
  document.documentElement.classList.remove("gray-mode", "color-weak-mode");
  for (const name of [
    "--primary-color",
    "--ra-layout-primary-color",
    "--ra-layout-sidebar-width",
  ]) {
    document.documentElement.style.removeProperty(name);
  }
  localStorage.clear();
});

afterEach(() => {
  while (wrappers.length > 0) wrappers.pop()?.unmount();
  document.body.innerHTML = "";
  document.documentElement.classList.remove("gray-mode", "color-weak-mode");
  vi.restoreAllMocks();
});

describe("SettingsDrawer browser interactions", () => {
  it("fails fast without the required Naive UI providers", () => {
    const pinia = createPinia();
    expect(() =>
      mount(SettingsDrawer, {
        props: { show: true },
        global: { plugins: [pinia] },
      }),
    ).toThrow(/message-provider/);
  });

  it("mounts normally with message and dialog providers", async () => {
    mountDrawer();
    await flushPromises();
    expect(document.body.textContent).toContain("布局配置");
  });

  it("uses one palette, previews live settings and preserves custom colors across tabs", async () => {
    const { store } = mountDrawer({
      presets: [
        { name: "深蓝", primaryColor: "#305AE8", icon: "" },
        { name: "松青", primaryColor: "#087667", icon: "" },
      ],
      storeOptions: { defaults: { primaryColor: "#305ae8" } },
    });
    await flushPromises();
    expect(document.querySelectorAll(".preset-card")).toHaveLength(2);
    expect(findButton("深蓝").getAttribute("aria-pressed")).toBe("true");
    findButton("松青").click();
    await flushPromises();
    expect(store.primaryColor).toBe("#087667");
    expect(
      document.querySelector(".appearance-preview")?.textContent,
    ).toContain("松青");
    store.primaryColor = "#a16207";
    store.borderRadius = "large";
    await openTab("功能");
    await openTab("布局");
    await openTab("外观");
    expect(
      document.querySelector(".preview-window")?.getAttribute("data-layout"),
    ).toBe("side");
    expect(
      document.querySelector(".appearance-preview")?.textContent,
    ).toContain("自定义");
    expect(document.querySelector(".preview-summary")?.textContent).toContain(
      "8px",
    );
    expect(
      document.querySelector('.preset-card[aria-pressed="true"]'),
    ).toBeNull();
    expect(store.primaryColor).toBe("#a16207");
  });

  it("restores CSS variables owned by a disposed settings store", async () => {
    document.documentElement.style.setProperty("--primary-color", "#111111");
    const pinia = createPinia();
    const store = createSettingsStore({ id: "settings-css-owner" })(pinia);

    expect(
      document.documentElement.style.getPropertyValue(
        "--ra-layout-primary-color",
      ),
    ).toBe("#409eff");
    expect(
      document.documentElement.style.getPropertyValue("--primary-color"),
    ).toBe("#409eff");

    store.$dispose();
    await nextTick();
    expect(
      document.documentElement.style.getPropertyValue(
        "--ra-layout-primary-color",
      ),
    ).toBe("");
    expect(
      document.documentElement.style.getPropertyValue("--primary-color"),
    ).toBe("#111111");
  });

  it("resets sections to the active store defaults", async () => {
    const { store, wrapper } = mountDrawer({
      storeOptions: {
        defaults: { primaryColor: "#722ed1", sidebarWidth: 260 },
      },
    });
    store.primaryColor = "#409eff";
    store.sidebarWidth = 300;

    findButton("恢复外观默认设置").click();
    await flushPromises();
    expect(store.primaryColor).toBe("#722ed1");
    expect(
      wrapper.getComponent(SettingsDrawer).emitted("resetAppearance"),
    ).toHaveLength(1);

    await openTab("布局");
    findButton("恢复布局默认设置").click();
    await flushPromises();
    expect(store.sidebarWidth).toBe(260);
  });

  it("only shows dimensions used by the selected navigation and keeps hidden preferences", async () => {
    const { store } = mountDrawer();
    await openTab("布局");
    const sliders = () => [...document.querySelectorAll(".slider-item > span:first-child")].map(item => item.textContent);
    expect(sliders()).toEqual(["侧栏宽度","收起宽度","顶栏高度","标签栏高度"]);
    store.sidebarWidth = 240;
    findButton("顶部菜单").click();
    await nextTick();
    expect(sliders()).toEqual(["标签栏高度"]);
    expect(document.querySelector(".menu-expand-section")).toBeNull();
    store.showTagsView = false;
    await nextTick();
    expect(document.body.textContent).not.toContain("尺寸调整");
    findButton("左侧混合").click();
    await nextTick();
    expect(sliders()).toEqual(["顶栏高度"]);
    findButton("左侧菜单").click();
    await nextTick();
    expect(store.sidebarWidth).toBe(240);
  });

  it("supports legacy motion off and replays without changing saved settings", async () => {
    const { store } = mountDrawer();
    store.transitionType = "none";
    await nextTick();
    expect(findButton("试播").disabled).toBe(true);
    const toggle = document.querySelector<HTMLElement>('[role="switch"]')!;
    toggle.click();
    await nextTick();
    expect(store.shouldEnableTransition).toBe(true);
    const before = store.settingsState;
    const preview = document.querySelector(".preview-main");
    findButton("试播").click();
    await nextTick();
    expect(document.querySelector(".preview-main")).not.toBe(preview);
    expect(store.settingsState).toEqual(before);
  });

  it("copies the importable settings only and clears visual effects on successful reset", async () => {
    const write = vi.spyOn(navigator.clipboard,"writeText").mockResolvedValue();
    localStorage.setItem("auth-token","not-exportable");
    const {store} = mountDrawer();
    await openTab("功能");
    document.querySelector<HTMLElement>('[role="switch"]')!.click();
    await nextTick();
    expect(document.documentElement.classList.contains("gray-mode")).toBe(true);
    findButton("复制配置").click();
    await flushPromises();
    const payload = write.mock.calls[0][0];
    expect(JSON.parse(payload)).toMatchObject({schemaVersion: 1, settings: store.settingsState, gray: true});
    expect(payload).not.toContain("not-exportable");
    findButton("重置所有配置").click();
    await confirmDialog();
    expect(document.documentElement.classList.contains("gray-mode")).toBe(false);
  });

  it("delegates cache clearing to the host without touching unrelated storage", async () => {
    localStorage.setItem("auth-token", "keep");
    localStorage.setItem("disposable-cache", "remove");
    const clearCache = vi.fn(() => {
      localStorage.removeItem("disposable-cache");
    });
    mountDrawer({ actions: { clearCache } });
    await openTab("功能");

    findButton("清除缓存").click();
    await confirmDialog();

    expect(clearCache).toHaveBeenCalledOnce();
    expect(localStorage.getItem("auth-token")).toBe("keep");
    expect(localStorage.getItem("disposable-cache")).toBeNull();
  });

  it("applies valid imports and rejects invalid files atomically", async () => {
    const { store } = mountDrawer();
    await openTab("功能");
    store.layoutMode = "side";
    store.sidebarWidth = 220;

    let selectedFile = new File(
      [
        JSON.stringify({
          schemaVersion: 1,
          settings: { layoutMode: "mix", sidebarWidth: 240 },
        }),
      ],
      "valid-layout.json",
      { type: "application/json" },
    );
    const nativeCreateElement = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation(
      (tagName: string, options?: ElementCreationOptions) => {
        const element = nativeCreateElement(tagName, options);
        if (tagName === "input" && element instanceof HTMLInputElement) {
          Object.defineProperty(element, "files", { value: [selectedFile] });
          element.click = () => element.dispatchEvent(new Event("change"));
        }
        return element;
      },
    );

    findButton("导入配置").click();
    await flushPromises();

    expect(store.layoutMode).toBe("mix");
    expect(store.sidebarWidth).toBe(240);

    selectedFile = new File(
      [
        JSON.stringify({
          schemaVersion: 1,
          settings: { layoutMode: "top", sidebarWidth: 9999 },
        }),
      ],
      "invalid-layout.json",
      { type: "application/json" },
    );
    findButton("导入配置").click();
    await flushPromises();

    expect(store.layoutMode).toBe("mix");
    expect(store.sidebarWidth).toBe(240);
  });

  it("rolls all settings back when reset theme synchronization fails", async () => {
    const { store } = mountDrawer({
      storeOptions: {
        defaults: { themeMode: "dark", layoutMode: "mix" },
        onThemeModeChange: async () => {
          throw new Error("theme sync failed");
        },
      },
    });
    await openTab("功能");

    findButton("重置所有配置").click();
    await confirmDialog();

    expect(store.themeMode).toBe("dark");
    expect(store.layoutMode).toBe("mix");
  });

  it("removes only its own global visual effects when unmounted", async () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      font: "",
      fillStyle: "",
      rotate: vi.fn(),
      fillText: vi.fn(),
    } as unknown as CanvasRenderingContext2D);
    vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue(
      "data:image/png;base64,layout-watermark",
    );
    const { wrapper } = mountDrawer();
    await openTab("功能");
    const switches = [...document.body.querySelectorAll('[role="switch"]')];
    expect(switches.length).toBeGreaterThanOrEqual(3);

    for (const item of switches.slice(-3)) {
      if (item instanceof HTMLElement) item.click();
    }
    await nextTick();

    expect(document.documentElement.classList.contains("gray-mode")).toBe(true);
    expect(document.documentElement.classList.contains("color-weak-mode")).toBe(
      true,
    );
    expect(
      document.querySelector('[data-robot-admin-layout-watermark="true"]'),
    ).not.toBeNull();

    wrapper.unmount();

    expect(document.documentElement.classList.contains("gray-mode")).toBe(
      false,
    );
    expect(document.documentElement.classList.contains("color-weak-mode")).toBe(
      false,
    );
    expect(
      document.querySelector('[data-robot-admin-layout-watermark="true"]'),
    ).toBeNull();
  });

  it("preserves visual-effect classes that were owned by the host", () => {
    document.documentElement.classList.add("gray-mode", "color-weak-mode");
    const { wrapper } = mountDrawer();

    wrapper.unmount();

    expect(document.documentElement.classList.contains("gray-mode")).toBe(true);
    expect(document.documentElement.classList.contains("color-weak-mode")).toBe(
      true,
    );
  });
});
