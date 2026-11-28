<script setup>
import { Search, X, RotateCcw } from '@lucide/vue'

defineProps({
  modelValue: { type: String, default: '' },
  placeholder: { type: String, default: 'Pesquisar...' },
  hasActiveFilters: { type: Boolean, default: false },
  totalItems: { type: Number, default: 0 }
})

const emit = defineEmits(['update:modelValue', 'reset'])
</script>

<template>
  <div class="table-toolbar">
    <div class="table-search-box">
      <Search :size="16" class="table-search-icon" />
      <input
        type="text"
        :value="modelValue"
        :placeholder="placeholder"
        @input="emit('update:modelValue', $event.target.value)"
      />
      <button
        v-if="modelValue"
        type="button"
        class="table-search-clear"
        @click="emit('update:modelValue', '')"
        title="Limpar pesquisa"
      >
        <X :size="14" />
      </button>
    </div>

    <div class="table-filters">
      <slot />
      <button
        v-if="hasActiveFilters"
        type="button"
        class="table-reset-btn"
        @click="emit('reset')"
        title="Limpar pesquisa e filtros"
      >
        <RotateCcw :size="14" /> Limpar
      </button>
      <span class="table-count-pill">{{ totalItems }} {{ totalItems === 1 ? 'registo' : 'registos' }}</span>
    </div>
  </div>
</template>

<style scoped>
.table-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}
.table-search-box {
  position: relative;
  flex: 1 1 260px;
  max-width: 380px;
}
.table-search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-secondary);
  pointer-events: none;
}
.table-search-box input {
  width: 100%;
  padding: 9px 34px 9px 36px;
  border: 1px solid var(--border-color);
  border-radius: 10px;
  font: inherit;
  font-size: 0.86rem;
  color: var(--text-dark);
  background: #f8fafc;
  transition: border-color 0.15s, background 0.15s;
}
.table-search-box input:focus {
  outline: none;
  border-color: #0757cb;
  background: #fff;
}
.table-search-clear {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  border: none;
  background: #e2e8f0;
  color: #475569;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.table-filters {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.table-filters :deep(select) {
  padding: 8px 12px;
  border: 1px solid var(--border-color);
  border-radius: 10px;
  background: #fff;
  color: var(--text-dark);
  font: inherit;
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
}
.table-reset-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 8px 11px;
  border: 1px solid #fecaca;
  background: #fef2f2;
  color: #b91c1c;
  border-radius: 10px;
  font: inherit;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
}
.table-count-pill {
  font-size: 0.8rem;
  font-weight: 700;
  color: #475569;
  background: #f1f5f9;
  padding: 6px 10px;
  border-radius: 999px;
}
</style>
