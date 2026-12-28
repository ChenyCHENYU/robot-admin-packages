// @vitest-environment happy-dom

import { afterEach, describe, expect, it } from "vitest";
import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { computed, defineComponent, h, inject, nextTick } from "vue";
import { createPinia } from "pinia";
import { createMemoryHistory, createRouter, type Router } from "vue-router";
import { NDropdown } from "naive-ui";
import ResponsiveMenu from "../src/components/ResponsiveMenu/index.vue";
import C_LayoutContainer from "../src/components/C_LayoutContainer/index.vue";
import { createSettingsStore } from "../src/stores/settings";
import { provideLayout } from "../src/composables/createLayoutContext";
import {
  MENU_COLLAPSE_KEY,
  type MenuCollapseHandlers,
} from "../src/composables/useLayoutContext";
import type { LayoutMode } from "../src/types";

const wrappers: VueWrapper[] = [];

async function createRouterForTest(): Promise<Router> {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      {
        path: "/",
        name: "Home",
        component: defineComponent({
          name: "HomeView",
          render: () => h("main", { "data-route-content": true }, "content"),
        }),
      },
    ],
  });
  await router.push("/");
  await router.isReady();
  return router;
}

async function mountMode(mode: LayoutMode) {
  const pinia = createPinia();
  const router = await createRouterForTest();
  const settings = createSettingsStore({
    id: `layout-browser-${mode}`,
    syncCssVariables: false,
  })(pinia);
  settings.layoutMode = mode;

  const Host = defineComponent({
    setup() {
      provideLayout({
        settings,
        menus: [],
        isDark: false,
        brand: { name: "Workspace" },
      });
      return () =>
        h(C_LayoutContainer, null, {
          footer: () => h("footer", { "data-slot": "footer" }, "footer"),
          header: () => h("header", { "data-slot": "header" }, "header"),
          "header-extra": () =>
            h("aside", { "data-slot": "header-extra" }, "extra"),
          menu: ({ collapsed, collapsedWidth }) =>
            h(
              "nav",
              {
                "data-slot": "menu",
                "data-collapsed": String(collapsed),
                "data-collapsed-width": String(collapsedWidth),
              },
              "menu",
            ),
          "tags-view": () => h("div", { "data-slot": "tags" }, "tags"),
        });
    },
  });
  const wrapper = mount(Host, {
    attachTo: document.body,
    global: { plugins: [pinia, router] },
  });
  wrappers.push(wrapper);
  await nextTick();
  await flushPromises();
  return { settings, wrapper };
}

afterEach(() => {
  while (wrappers.length > 0) wrappers.pop()?.unmount();
  document.body.innerHTML = "";
});

describe("layout container browser contract", () => {
  it("keeps nested routes and disabled leaves when the horizontal menu overflows", async () => {
    const pinia = createPinia();
    const router = await createRouterForTest();
    const settings = createSettingsStore({ id: "responsive-menu", syncCssVariables: false })(pinia);
    const leaf = { path: "/reports/orders", label: "Orders", disabled: true };
    const group = { path: "/reports", label: "Reports", children: [leaf] };
    const data = [{ path: "/" }, { path: "/demo", children: [group] }];
    const Host = defineComponent({
      setup() {
        provideLayout({ settings, menus: data, isDark: false });
        return () => h(ResponsiveMenu, { data });
      },
    });
    const wrapper = mount(Host, { global: { plugins: [pinia, router] } });
    wrappers.push(wrapper);
    Object.defineProperty(wrapper.get(".responsive-menu").element, "offsetWidth", { value: 100 });
    await flushPromises();
    const dropdown = wrapper.getComponent(NDropdown);
    expect(dropdown.props("options")).toMatchObject([
      { key: "/demo", children: [{ key: group.path, children: [
        { key: leaf.path, label: leaf.label, disabled: true },
      ] }] },
    ]);
    await wrapper.get(".responsive-menu__more-btn").trigger("keydown", { key: "ArrowDown" });
    expect(dropdown.props("show")).toBe(true);
  });

  const modes: LayoutMode[] = [
    "side",
    "top",
    "mix",
    "mix-top",
    "reverse-horizontal-mix",
    "card-layout",
  ];

  for (const mode of modes) {
    it(`mounts ${mode} with the shared route renderer`, async () => {
      const { wrapper } = await mountMode(mode);
      expect(wrapper.find("[data-ra-layout]").exists()).toBe(true);
      expect(wrapper.find("[data-route-content]").text()).toBe("content");
      expect(wrapper.find('[data-slot="footer"]').exists()).toBe(true);
      // 侧栏预设只提供给 Side 插槽，不向其他五种布局的菜单传播。
      expect(wrapper.find("[data-ra-sidebar-nav]").exists()).toBe(mode === "side");
    });
  }

  it("shares reactive collapse state and custom width with the side menu slot", async () => {
    const { settings, wrapper } = await mountMode("side");
    const menu = wrapper.get('[data-ra-sidebar-nav] [data-slot="menu"]');
    expect(menu.attributes("data-collapsed")).toBe("false");
    expect(menu.attributes("data-collapsed-width")).toBe("64");

    settings.sidebarCollapsedWidth = 96;
    settings.collapsed = true;
    await nextTick();
    expect(menu.attributes("data-collapsed")).toBe("true");
    expect(menu.attributes("data-collapsed-width")).toBe("96");

    settings.collapsed = false;
    await nextTick();
    expect(menu.attributes("data-collapsed")).toBe("false");
    expect(menu.attributes("data-collapsed-width")).toBe("96");
  });

  it("keeps typed and legacy collapse injections synchronized", async () => {
    const pinia = createPinia();
    const router = await createRouterForTest();
    const settings = createSettingsStore({
      id: "layout-collapse-browser",
      syncCssVariables: false,
    })(pinia);
    const Consumer = defineComponent({
      setup() {
        const typed = inject(MENU_COLLAPSE_KEY);
        const legacy = inject<MenuCollapseHandlers>("menuCollapse");
        if (!typed || !legacy) throw new Error("collapse injection missing");
        return () =>
          h(
            "button",
            {
              "data-collapse": String(typed.isCollapsed.value),
              onClick: () => legacy.handleCollapsedChange(true),
            },
            "collapse",
          );
      },
    });
    const Host = defineComponent({
      setup() {
        provideLayout({ settings, menus: [], isDark: false });
        return () =>
          h(C_LayoutContainer, null, {
            header: () => h(Consumer),
            menu: () => h("nav"),
          });
      },
    });
    const wrapper = mount(Host, {
      attachTo: document.body,
      global: { plugins: [pinia, router] },
    });
    wrappers.push(wrapper);
    await flushPromises();

    const button = wrapper.get("button");
    expect(button.attributes("data-collapse")).toBe("false");
    await button.trigger("click");
    expect(settings.collapsed).toBe(true);
    expect(computed(() => settings.collapsed).value).toBe(true);
  });
});
