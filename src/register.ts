import { Puzzle } from "@lucide/vue";
import { defineComponent, h } from "vue";
import ModulePage from "./ModulePage.vue";
import VersionSourcePanel from "./VersionSourcePanel.vue";
import { versionSourceState } from "./version-source";
import { createNotebook } from "./notes";
import "./styles/module.css";
import enUS from "./locales/en-US.json";
import zhCN from "./locales/zh-CN.json";
import type { ActivateAddonV1 } from "./sdk/hostSdkV1";

// Library import has no side effects: the host provides a fresh SDK on activation.
export const activate: ActivateAddonV1 = (host) => {
  host.onCleanup(host.i18n.register({ "en-US": enUS, "zh-CN": zhCN }));
  host.ui.addHomeWidget?.({
    id: "demo-tools",
    title: () => host.i18n.t("homeWidgetTitle"),
    component: defineComponent({
      name: "DemoToolsHomeWidget",
      setup: () => () => h("section", { class: "demo-panel" }, [
        h("strong", host.i18n.t("homeWidgetTitle")),
        h("p", host.i18n.t("homeWidgetDescription")),
      ]),
    }),
  });
  const notebook = createNotebook(host.getCapability("storage", 1));
  const versionSource = versionSourceState();
  void versionSource.load(host.getCapability("storage", 1));
  host.onCleanup(host.ui.registerExtension("game.version-source", versionSource.mode));
  host.onCleanup(host.ui.addSettingsSection({ id: "version-source", title: () => host.i18n.t("versionSourceTitle"), component: defineComponent({ name: "VersionSourcePanel", setup: () => () => h(VersionSourcePanel, { host, versionSource }) }) }));
  host.onCleanup(host.ui.addRoute({
    id: "workspace",
    path: `/modules/${host.moduleId}`,
    title: () => host.i18n.t("navTitle"),
    icon: Puzzle,
    component: defineComponent({
      name: "DemoToolsWorkspace",
      setup: () => () => h(ModulePage, { host, notebook }),
    }),
  }));
};
