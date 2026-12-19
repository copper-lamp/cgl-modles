<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import type { CopperHostSdkV1 } from "./sdk/hostSdkV1";
import type { versionSourceState } from "./version-source";

const { host, versionSource } = defineProps<{ host: CopperHostSdkV1; versionSource: ReturnType<typeof versionSourceState> }>();
const failed = ref(false);
const busy = ref(false);
const options = computed(() => [
  { value: "default", label: host.i18n.t("versionSourceDefault") },
  { value: "featured", label: host.i18n.t("versionSourceFeatured") },
]);
onMounted(async () => { await versionSource.load(host.getCapability("storage", 1)); });
async function choose(value: string) {
  if (busy.value || !versionSource.ready.value) return;
  busy.value = true;
  failed.value = !(await versionSource.set(value === "featured" ? "featured" : "default"));
  busy.value = false;
}
</script>
<template>
  <div class="demo-source">
    <div class="demo-source__text">
      <p>{{ host.i18n.t("versionSourceHint") }}</p>
      <p v-if="failed" class="demo-source__error" role="alert">{{ host.i18n.t("versionSourceSaveError") }}</p>
    </div>
    <component
      :is="host.ui.components.CoSegmented"
      :model-value="versionSource.current()"
      :options="options"
      :disabled="!versionSource.ready.value || busy"
      @update:model-value="choose"
    />
  </div>
</template>
<style scoped>
.demo-source { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--copper-space-3); padding: var(--copper-space-2) 0; }
.demo-source__text { flex: 1 1 16rem; }
.demo-source__error { color: var(--copper-danger); }
</style>
