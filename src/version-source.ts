import { ref } from "vue";
import type { AddonGameManifestV1, AddonGameVersionV1, AddonVersionSourceV1, StorageV1 } from "./sdk/hostSdkV1";

const KEY = "version-source-v1";
const DIRECT: AddonGameVersionV1["packageType"][] = ["gdk", "uwp"];
const selector = ref<"default" | "featured">("default");
const ready = ref(false);
const storage = ref<StorageV1 | undefined>();

export function isFeatured(version: AddonGameVersionV1): boolean {
  return version.kind === "release"
    && version.packageType === "gdk"
    && version.gameVersion.split(".").slice(0, 2).join(".") === "1.21"
    && !version.hasLoader
    && DIRECT.includes(version.packageType);
}

export function selectVersions(manifest: AddonGameManifestV1, active: boolean): AddonGameManifestV1 {
  if (!active) return manifest;
  const releases = manifest.releases.filter(isFeatured);
  return { releases, previews: [], latestRelease: releases[0] ?? null, latestPreview: null };
}

const extension: AddonVersionSourceV1 = {
  label: () => selector.value === "featured" && ready.value ? "精选 1.21 正式版" : "默认版本源",
  transform: ({ manifest }) => selectVersions(manifest, selector.value === "featured" && ready.value),
};

export async function loadVersionSource(store: StorageV1 | undefined): Promise<void> {
  storage.value = store;
  if (!store) { ready.value = false; return; }
  try {
    const value = await store.get(KEY);
    if (value === null || value === "default" || value === "featured") selector.value = value ?? "default";
    else { await store.set(KEY, null); selector.value = "default"; }
  } catch {
    selector.value = "default";
  } finally {
    ready.value = true;
  }
}

export async function setVersionSource(value: "default" | "featured"): Promise<boolean> {
  if (!storage.value || !ready.value) return false;
  const previous = selector.value;
  selector.value = value;
  try {
    await storage.value.set(KEY, value);
    return true;
  } catch {
    selector.value = previous;
    return false;
  }
}

export function versionSourceState() {
  return { selector, ready, mode: extension, current: () => selector.value, set: setVersionSource, load: loadVersionSource };
}
