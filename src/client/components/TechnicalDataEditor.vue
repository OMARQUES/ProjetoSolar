<template>
  <article class="rounded-xl border border-border bg-card p-4 shadow-sm">
    <div class="flex items-center justify-between gap-2">
      <h3 class="text-sm font-semibold text-foreground">Cadastro de Arranjos</h3>
      <div class="flex flex-wrap gap-2">
        <UIButton size="sm" variant="outline" @click="showModuleModal = true">+ Módulo</UIButton>
        <UIButton size="sm" variant="outline" @click="showInverterModal = true">+ Inversor</UIButton>
        <UIButton size="sm" variant="outline" @click="addArrangement">+ Arranjo</UIButton>
        <UIButton size="sm" :disabled="saving" @click="save">{{ saving ? 'Salvando...' : 'Salvar arranjos' }}</UIButton>
      </div>
    </div>

    <div class="mt-3 space-y-3">
      <article v-for="arrangement in arrangements" :key="arrangement.id" class="rounded-md border border-border bg-background p-3">
        <div class="grid gap-3 md:grid-cols-2">
          <label class="space-y-1">
            <span class="text-xs font-medium text-foreground">Módulo</span>
            <Select v-model="arrangement.moduleId">
              <option value="">Selecione</option>
              <option v-for="item in activeModules" :key="item.id" :value="item.id">{{ item.brand }} - {{ item.model }}</option>
            </Select>
          </label>
          <label class="space-y-1">
            <span class="text-xs font-medium text-foreground">Quantidade de módulos</span>
            <Input
              type="number"
              min="1"
              :model-value="String(arrangement.moduleQty)"
              @update:model-value="arrangement.moduleQty = toPositiveInteger($event)"
            />
          </label>
          <div class="rounded-md bg-muted/35 px-2 py-1 text-xs text-foreground">
            Potência de pico (kWp): <strong>{{ modulePeakPowerKw(arrangement).toFixed(2) }}</strong>
          </div>
          <div class="rounded-md bg-muted/35 px-2 py-1 text-xs text-foreground">
            Área total dos módulos (m²): <strong>{{ moduleTotalArea(arrangement).toFixed(2) }}</strong>
          </div>
          <div class="rounded-md bg-muted/35 px-2 py-1 text-xs text-foreground md:col-span-2">
            <p class="font-medium">Datasheet do módulo</p>
            <div class="mt-1 flex flex-wrap gap-1">
              <a
                v-for="sheet in moduleDocuments(arrangement.moduleId, 'datasheet')"
                :key="sheet.id"
                :href="equipmentDatasheetViewUrl('module', sheet.equipmentId, sheet.id)"
                target="_blank"
                rel="noopener noreferrer"
                class="rounded bg-primary/10 px-2 py-0.5 text-primary hover:bg-primary/20"
              >
                {{ sheet.originalName }}
              </a>
              <span v-if="moduleDocuments(arrangement.moduleId, 'datasheet').length === 0" class="text-muted-foreground">Nenhum datasheet.</span>
            </div>
            <p class="mt-2 font-medium">Inmetro do módulo</p>
            <div class="mt-1 flex flex-wrap gap-1">
              <a
                v-for="sheet in moduleDocuments(arrangement.moduleId, 'inmetro')"
                :key="sheet.id"
                :href="equipmentDatasheetViewUrl('module', sheet.equipmentId, sheet.id)"
                target="_blank"
                rel="noopener noreferrer"
                class="rounded bg-primary/10 px-2 py-0.5 text-primary hover:bg-primary/20"
              >
                {{ sheet.originalName }}
              </a>
              <span v-if="moduleDocuments(arrangement.moduleId, 'inmetro').length === 0" class="text-muted-foreground">Nenhum arquivo Inmetro.</span>
            </div>
          </div>

          <label class="space-y-1">
            <span class="text-xs font-medium text-foreground">Inversor</span>
            <Select v-model="arrangement.inverterId">
              <option value="">Selecione</option>
              <option v-for="item in activeInverters" :key="item.id" :value="item.id">{{ item.brand }} - {{ item.model }}</option>
            </Select>
          </label>
          <label class="space-y-1">
            <span class="text-xs font-medium text-foreground">Quantidade de inversores</span>
            <Input
              type="number"
              min="1"
              :model-value="String(arrangement.inverterQty)"
              @update:model-value="arrangement.inverterQty = toPositiveInteger($event)"
            />
          </label>
          <div class="rounded-md bg-muted/35 px-2 py-1 text-xs text-foreground">
            Potência nominal total (kW): <strong>{{ inverterNominalTotalKw(arrangement).toFixed(2) }}</strong>
          </div>
          <div class="rounded-md bg-muted/35 px-2 py-1 text-xs text-foreground">
            <p class="font-medium">Datasheet do inversor</p>
            <div class="mt-1 flex flex-wrap gap-1">
              <a
                v-for="sheet in inverterDocuments(arrangement.inverterId, 'datasheet')"
                :key="sheet.id"
                :href="equipmentDatasheetViewUrl('inverter', sheet.equipmentId, sheet.id)"
                target="_blank"
                rel="noopener noreferrer"
                class="rounded bg-primary/10 px-2 py-0.5 text-primary hover:bg-primary/20"
              >
                {{ sheet.originalName }}
              </a>
              <span v-if="inverterDocuments(arrangement.inverterId, 'datasheet').length === 0" class="text-muted-foreground">Nenhum datasheet.</span>
            </div>
            <p class="mt-2 font-medium">Inmetro do inversor</p>
            <div class="mt-1 flex flex-wrap gap-1">
              <a
                v-for="sheet in inverterDocuments(arrangement.inverterId, 'inmetro')"
                :key="sheet.id"
                :href="equipmentDatasheetViewUrl('inverter', sheet.equipmentId, sheet.id)"
                target="_blank"
                rel="noopener noreferrer"
                class="rounded bg-primary/10 px-2 py-0.5 text-primary hover:bg-primary/20"
              >
                {{ sheet.originalName }}
              </a>
              <span v-if="inverterDocuments(arrangement.inverterId, 'inmetro').length === 0" class="text-muted-foreground">Nenhum arquivo Inmetro.</span>
            </div>
          </div>
        </div>

        <div class="mt-2 flex justify-end">
          <UIButton size="sm" variant="ghost" class-name="text-destructive" @click="removeArrangement(arrangement.id)">Remover arranjo</UIButton>
        </div>
      </article>
    </div>

    <p v-if="errorMessage" class="mt-2 text-xs text-destructive">{{ errorMessage }}</p>
  </article>

  <Modal :open="showModuleModal" title="Novo módulo (Global)" @close="closeModuleModal">
    <form class="space-y-2" @submit.prevent="createModule">
      <Input v-model="moduleForm.model" placeholder="Modelo" required />
      <Input v-model="moduleForm.brand" placeholder="Marca" required />
      <Input v-model="moduleForm.powerWp" type="number" min="1" step="1" placeholder="Potência (Wp)" required />
      <Input v-model="moduleForm.widthM" type="number" min="0" step="0.001" placeholder="Largura (m)" required />
      <Input v-model="moduleForm.heightM" type="number" min="0" step="0.001" placeholder="Altura (m)" required />
      <div class="grid gap-2 md:grid-cols-2">
        <UploadDropField
          label="Datasheet (opcional)"
          :selected-file-names="moduleDatasheetFiles.map((file) => file.name)"
          @select-files="onModuleDatasheetFilesSelected"
          @remove-file="removeModuleDatasheetFile"
        />
        <UploadDropField
          label="Inmetro (opcional)"
          :selected-file-names="moduleInmetroFiles.map((file) => file.name)"
          @select-files="onModuleInmetroFilesSelected"
          @remove-file="removeModuleInmetroFile"
        />
      </div>
      <div class="flex justify-end gap-2">
        <UIButton type="button" variant="outline" @click="closeModuleModal">Cancelar</UIButton>
        <UIButton type="submit" :disabled="creatingCatalogItem">{{ creatingCatalogItem ? 'Salvando...' : 'Salvar' }}</UIButton>
      </div>
    </form>
  </Modal>

  <Modal :open="showInverterModal" title="Novo inversor (Global)" @close="closeInverterModal">
    <form class="space-y-2" @submit.prevent="createInverter">
      <Input v-model="inverterForm.model" placeholder="Modelo" required />
      <Input v-model="inverterForm.brand" placeholder="Marca" required />
      <Input v-model="inverterForm.nominalKw" type="number" min="0.01" step="0.01" placeholder="Potência nominal (kW)" required />
      <Input v-model="inverterForm.peakA" type="number" min="0" step="0.01" placeholder="Corrente de pico (A)" />
      <Textarea v-model="inverterForm.mpptConfig" placeholder="Configuração de strings (MPPTs)" />
      <div class="grid gap-2 md:grid-cols-2">
        <UploadDropField
          label="Datasheet (opcional)"
          :selected-file-names="inverterDatasheetFiles.map((file) => file.name)"
          @select-files="onInverterDatasheetFilesSelected"
          @remove-file="removeInverterDatasheetFile"
        />
        <UploadDropField
          label="Inmetro (opcional)"
          :selected-file-names="inverterInmetroFiles.map((file) => file.name)"
          @select-files="onInverterInmetroFilesSelected"
          @remove-file="removeInverterInmetroFile"
        />
      </div>
      <div class="flex justify-end gap-2">
        <UIButton type="button" variant="outline" @click="closeInverterModal">Cancelar</UIButton>
        <UIButton type="submit" :disabled="creatingCatalogItem">{{ creatingCatalogItem ? 'Salvando...' : 'Salvar' }}</UIButton>
      </div>
    </form>
  </Modal>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';

import UIButton from '@client/components/ui/Button.vue';
import Input from '@client/components/ui/Input.vue';
import Modal from '@client/components/ui/Modal.vue';
import Select from '@client/components/ui/Select.vue';
import Textarea from '@client/components/ui/Textarea.vue';
import UploadDropField from '@client/components/ui/UploadDropField.vue';
import {
  createGlobalSolarInverter,
  createGlobalSolarModule,
  equipmentDatasheetViewUrl,
  listGlobalSolarInverters,
  listGlobalSolarModules,
  patchWizardFields,
  uploadEquipmentDatasheet
} from '@client/services/api';
import type { GlobalSolarInverter, GlobalSolarModule, WizardResponse } from '@client/types/api';

type Arrangement = {
  id: string;
  moduleId: string;
  moduleQty: number;
  inverterId: string;
  inverterQty: number;
};

const props = defineProps<{
  projectId: string;
  wizard: WizardResponse | null;
}>();

const emit = defineEmits<{
  changed: [];
}>();

const arrangements = ref<Arrangement[]>([]);
const modules = ref<GlobalSolarModule[]>([]);
const inverters = ref<GlobalSolarInverter[]>([]);
const saving = ref(false);
const creatingCatalogItem = ref(false);
const loadingCatalogs = ref(false);
const errorMessage = ref('');

const showModuleModal = ref(false);
const showInverterModal = ref(false);
const moduleDatasheetFiles = ref<File[]>([]);
const moduleInmetroFiles = ref<File[]>([]);
const inverterDatasheetFiles = ref<File[]>([]);
const inverterInmetroFiles = ref<File[]>([]);

const moduleForm = reactive({
  model: '',
  brand: '',
  powerWp: '',
  widthM: '',
  heightM: ''
});

const inverterForm = reactive({
  model: '',
  brand: '',
  nominalKw: '',
  peakA: '',
  mpptConfig: ''
});

const activeModules = computed(() => modules.value.filter((item) => item.active));
const activeInverters = computed(() => inverters.value.filter((item) => item.active));
const technicalStep = computed(() => props.wizard?.steps.find((item) => item.key === 'evidencias_tecnicas') ?? null);

function createLocalId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${random}`;
}

function parseNumber(value: string, fallback = 0): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function toPositiveInteger(raw: string): number {
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) return 1;
  return Math.floor(parsed);
}

function readFieldValue(key: string): unknown {
  return technicalStep.value?.fields.find((field) => field.key === key)?.value ?? null;
}

function hydrateFromWizard(): void {
  const arrays = readFieldValue('pv_arrays_json');
  arrangements.value = Array.isArray(arrays) ? (arrays as Arrangement[]) : [];
}

async function loadCatalogs(): Promise<void> {
  loadingCatalogs.value = true;
  try {
    const [moduleItems, inverterItems] = await Promise.all([listGlobalSolarModules(), listGlobalSolarInverters()]);
    modules.value = moduleItems;
    inverters.value = inverterItems;
  } finally {
    loadingCatalogs.value = false;
  }
}

function moduleById(moduleId: string): GlobalSolarModule | null {
  return modules.value.find((item) => item.id === moduleId) ?? null;
}

function inverterById(inverterId: string): GlobalSolarInverter | null {
  return inverters.value.find((item) => item.id === inverterId) ?? null;
}

function moduleDocuments(moduleId: string, kind: 'datasheet' | 'inmetro') {
  return (moduleById(moduleId)?.datasheets ?? []).filter((item) => item.documentKind === kind);
}

function inverterDocuments(inverterId: string, kind: 'datasheet' | 'inmetro') {
  return (inverterById(inverterId)?.datasheets ?? []).filter((item) => item.documentKind === kind);
}

function modulePeakPowerKw(arrangement: Arrangement): number {
  const module = moduleById(arrangement.moduleId);
  if (!module) return 0;
  return (module.powerWp / 1000) * arrangement.moduleQty;
}

function moduleTotalArea(arrangement: Arrangement): number {
  const module = moduleById(arrangement.moduleId);
  if (!module) return 0;
  return module.widthM * module.heightM * arrangement.moduleQty;
}

function inverterNominalTotalKw(arrangement: Arrangement): number {
  const inverter = inverterById(arrangement.inverterId);
  if (!inverter) return 0;
  return inverter.nominalKw * arrangement.inverterQty;
}

function addArrangement(): void {
  arrangements.value = [
    ...arrangements.value,
    {
      id: createLocalId('arr'),
      moduleId: activeModules.value[0]?.id ?? '',
      moduleQty: 1,
      inverterId: activeInverters.value[0]?.id ?? '',
      inverterQty: 1
    }
  ];
}

function removeArrangement(arrangementId: string): void {
  arrangements.value = arrangements.value.filter((item) => item.id !== arrangementId);
}

function onModuleDatasheetFilesSelected(files: File[]): void {
  moduleDatasheetFiles.value = [...moduleDatasheetFiles.value, ...files];
}

function onModuleInmetroFilesSelected(files: File[]): void {
  moduleInmetroFiles.value = [...moduleInmetroFiles.value, ...files];
}

function onInverterDatasheetFilesSelected(files: File[]): void {
  inverterDatasheetFiles.value = [...inverterDatasheetFiles.value, ...files];
}

function onInverterInmetroFilesSelected(files: File[]): void {
  inverterInmetroFiles.value = [...inverterInmetroFiles.value, ...files];
}

function removeModuleDatasheetFile(index: number): void {
  moduleDatasheetFiles.value = moduleDatasheetFiles.value.filter((_, currentIndex) => currentIndex !== index);
}

function removeModuleInmetroFile(index: number): void {
  moduleInmetroFiles.value = moduleInmetroFiles.value.filter((_, currentIndex) => currentIndex !== index);
}

function removeInverterDatasheetFile(index: number): void {
  inverterDatasheetFiles.value = inverterDatasheetFiles.value.filter((_, currentIndex) => currentIndex !== index);
}

function removeInverterInmetroFile(index: number): void {
  inverterInmetroFiles.value = inverterInmetroFiles.value.filter((_, currentIndex) => currentIndex !== index);
}

function closeModuleModal(): void {
  moduleForm.model = '';
  moduleForm.brand = '';
  moduleForm.powerWp = '';
  moduleForm.widthM = '';
  moduleForm.heightM = '';
  moduleDatasheetFiles.value = [];
  moduleInmetroFiles.value = [];
  showModuleModal.value = false;
}

function closeInverterModal(): void {
  inverterForm.model = '';
  inverterForm.brand = '';
  inverterForm.nominalKw = '';
  inverterForm.peakA = '';
  inverterForm.mpptConfig = '';
  inverterDatasheetFiles.value = [];
  inverterInmetroFiles.value = [];
  showInverterModal.value = false;
}

async function createModule(): Promise<void> {
  creatingCatalogItem.value = true;
  errorMessage.value = '';

  try {
    const created = await createGlobalSolarModule({
      model: moduleForm.model.trim(),
      brand: moduleForm.brand.trim(),
      powerWp: parseNumber(moduleForm.powerWp, 0),
      widthM: parseNumber(moduleForm.widthM, 0),
      heightM: parseNumber(moduleForm.heightM, 0)
    });

    for (const file of moduleDatasheetFiles.value) {
      await uploadEquipmentDatasheet({
        equipmentType: 'module',
        equipmentId: created.id,
        documentKind: 'datasheet',
        file
      });
    }

    for (const file of moduleInmetroFiles.value) {
      await uploadEquipmentDatasheet({
        equipmentType: 'module',
        equipmentId: created.id,
        documentKind: 'inmetro',
        file
      });
    }

    await loadCatalogs();
    closeModuleModal();
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Falha ao criar módulo global.';
  } finally {
    creatingCatalogItem.value = false;
  }
}

async function createInverter(): Promise<void> {
  creatingCatalogItem.value = true;
  errorMessage.value = '';

  try {
    const created = await createGlobalSolarInverter({
      model: inverterForm.model.trim(),
      brand: inverterForm.brand.trim(),
      nominalKw: parseNumber(inverterForm.nominalKw, 0),
      peakA: inverterForm.peakA.trim() ? parseNumber(inverterForm.peakA, 0) : undefined,
      mpptConfig: inverterForm.mpptConfig.trim() || undefined
    });

    for (const file of inverterDatasheetFiles.value) {
      await uploadEquipmentDatasheet({
        equipmentType: 'inverter',
        equipmentId: created.id,
        documentKind: 'datasheet',
        file
      });
    }

    for (const file of inverterInmetroFiles.value) {
      await uploadEquipmentDatasheet({
        equipmentType: 'inverter',
        equipmentId: created.id,
        documentKind: 'inmetro',
        file
      });
    }

    await loadCatalogs();
    closeInverterModal();
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Falha ao criar inversor global.';
  } finally {
    creatingCatalogItem.value = false;
  }
}

function selectedModuleSnapshots(): Array<{
  id: string;
  model: string;
  brand: string;
  powerWp: number;
  widthM: number;
  heightM: number;
}> {
  const ids = Array.from(new Set(arrangements.value.map((item) => item.moduleId).filter(Boolean)));
  return ids
    .map((id) => moduleById(id))
    .filter((item): item is GlobalSolarModule => Boolean(item))
    .map((item) => ({
      id: item.id,
      model: item.model,
      brand: item.brand,
      powerWp: item.powerWp,
      widthM: item.widthM,
      heightM: item.heightM
    }));
}

function selectedInverterSnapshots(): Array<{
  id: string;
  model: string;
  brand: string;
  nominalKw: number;
  peakA: number | null;
  mpptConfig: string;
}> {
  const ids = Array.from(new Set(arrangements.value.map((item) => item.inverterId).filter(Boolean)));
  return ids
    .map((id) => inverterById(id))
    .filter((item): item is GlobalSolarInverter => Boolean(item))
    .map((item) => ({
      id: item.id,
      model: item.model,
      brand: item.brand,
      nominalKw: item.nominalKw,
      peakA: item.peakA,
      mpptConfig: item.mpptConfig
    }));
}

async function save(): Promise<void> {
  saving.value = true;
  errorMessage.value = '';

  try {
    await patchWizardFields({
      projectId: props.projectId,
      stepKey: 'evidencias_tecnicas',
      fields: {
        pv_module_catalog_json: selectedModuleSnapshots(),
        pv_inverter_catalog_json: selectedInverterSnapshots(),
        pv_arrays_json: arrangements.value
      }
    });

    emit('changed');
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Falha ao salvar arranjos.';
  } finally {
    saving.value = false;
  }
}

watch(
  () => props.wizard,
  () => hydrateFromWizard(),
  { immediate: true, deep: false }
);

void loadCatalogs();
</script>
