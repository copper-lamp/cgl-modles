// Standalone layout preview only. Launcher and storage are deliberately absent.
import { createApp, defineComponent, h, ref } from "vue";
import { activate } from "./register";
import type { AddonRouteV1, CopperHostSdkV1 } from "./sdk/hostSdkV1";
import "./styles/dev-preview.css";

const locale = ref(navigator.language.startsWith("zh") ? "zh-CN" : "en-US");
let route: AddonRouteV1 | undefined;
let packs: Record<string, Record<string, string>> = {};
const cleanup: Array<() => void> = [];
const titlebarTarget = "#preview-titlebar-actions";
const theme = { mode: "auto", accent: "" } as const;
const host: CopperHostSdkV1 = {
  sdkVersion: 1,
  moduleId: "copper-lamp.demo-tools",
  onCleanup(fn) { cleanup.push(fn); },
  getCapability() { return undefined; },
  ui: {
    components: { CoSegmented: defineComponent({ props: ["modelValue", "options", "disabled"], emits: ["update:modelValue"], setup: (props, { emit }) => () => h("div", { role: "group" }, (props.options ?? []).map((option: { value: string; label: string }) => h("button", { type: "button", "aria-pressed": option.value === props.modelValue, disabled: props.disabled, onClick: () => emit("update:modelValue", option.value) }, option.label))) }) },
    registerExtension() { return () => {}; },
    addRoute(value) { route = value; return () => { route = undefined; }; },
    addSettingsSection() { return () => {}; },
    titlebarTarget,
  },
  i18n: {
    locale,
    register(value) { packs = value; return () => { packs = {}; }; },
    t(key, params) {
      const value = packs[locale.value]?.[key] ?? packs["en-US"]?.[key] ?? key;
      return value.replace(/\{(\w+)\}/g, (match, name: string) => String(params?.[name] ?? match));
    },
  },
  theme,
};
const dispose = activate(host);
if (dispose) cleanup.push(dispose);
const page = route?.component;
if (!page) throw new Error("Demo Tools did not register its route");
document.documentElement.lang = locale.value;
document.title = host.i18n.t("previewTitle");
const title = document.querySelector("#preview-title");
if (title) title.textContent = document.title;
const app = createApp({ render: () => h(page) });
app.mount("#app");
if (import.meta.hot) import.meta.hot.dispose(() => {
  app.unmount();
  for (const teardown of cleanup.reverse()) teardown();
});
