<script setup>
import { computed } from 'vue'
import { ChevronLeft, ChevronRight } from '@lucide/vue'

const props = defineProps({
  page: { type: Number, required: true },
  pageSize: { type: Number, required: true },
  totalItems: { type: Number, required: true },
  totalPages: { type: Number, required: true }
})

const emit = defineEmits(['update:page', 'update:pageSize'])

const startItem = computed(() => (props.totalItems === 0 ? 0 : (props.page - 1) * props.pageSize + 1))
const endItem = computed(() => Math.min(props.page * props.pageSize, props.totalItems))

const visiblePages = computed(() => {
  const total = props.totalPages
  const current = props.page
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)

  const pages = [1]
  if (current > 3) pages.push('...')
  const from = Math.max(2, current - 1)
  const to = Math.min(total - 1, current + 1)
  for (let i = from; i <= to; i++) pages.push(i)
  if (current < total - 2) pages.push('...')
  pages.push(total)
  return pages
})
</script>

<template>
  <div v-if="totalItems > 0" class="table-pagination">
    <div class="pagination-info">
      Mostrando <strong>{{ startItem }}–{{ endItem }}</strong> de <strong>{{ totalItems }}</strong> registos
    </div>

    <div class="pagination-controls">
      <label class="page-size-label">
        Por página:
        <select
          class="page-size-select"
          :value="pageSize"
          @change="emit('update:pageSize', Number($event.target.value))"
        >
          <option :value="5">5</option>
          <option :value="10">10</option>
          <option :value="20">20</option>
          <option :value="50">50</option>
        </select>
      </label>

      <div class="page-buttons">
        <button
          type="button"
          class="page-btn"
          :disabled="page <= 1"
          @click="emit('update:page', page - 1)"
          title="Página anterior"
        >
          <ChevronLeft :size="15" />
        </button>

        <template v-for="(p, idx) in visiblePages" :key="idx">
          <span v-if="p === '...'" class="page-ellipsis">...</span>
          <button
            v-else
            type="button"
            class="page-btn"
            :class="{ active: p === page }"
            @click="emit('update:page', p)"
          >
            {{ p }}
          </button>
        </template>

        <button
          type="button"
          class="page-btn"
          :disabled="page >= totalPages"
          @click="emit('update:page', page + 1)"
          title="Próxima página"
        >
          <ChevronRight :size="15" />
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.table-pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid #f1f5f9;
  font-size: 0.84rem;
  color: var(--text-secondary);
}
.pagination-info strong {
  color: var(--text-dark);
}
.pagination-controls {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}
.page-size-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.82rem;
}
.page-size-select {
  padding: 5px 8px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: #fff;
  color: var(--text-dark);
  font: inherit;
  font-weight: 600;
}
.page-buttons {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.page-btn {
  min-width: 32px;
  height: 32px;
  padding: 0 8px;
  border: 1px solid var(--border-color);
  background: #fff;
  color: var(--text-dark);
  border-radius: 8px;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s, border-color 0.15s, color 0.15s;
}
.page-btn:hover:not(:disabled) {
  background: #f0f5fd;
  border-color: #c5d7f2;
  color: #0757cb;
}
.page-btn.active {
  background: #0757cb;
  border-color: #0757cb;
  color: #fff;
}
.page-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.page-ellipsis {
  padding: 0 4px;
  color: var(--text-secondary);
}
</style>
