import { ref, reactive, computed, watch } from 'vue'

export function useTableState(sourceRef, { initialFilters = {}, matchFn, defaultPageSize = 10 } = {}) {
  const searchQuery = ref('')
  const filters = reactive({ ...initialFilters })
  const page = ref(1)
  const pageSize = ref(defaultPageSize)

  const filteredItems = computed(() => {
    const list = sourceRef.value || []
    const q = searchQuery.value.trim().toLowerCase()
    return list.filter((item) => matchFn(item, q, filters))
  })

  const totalItems = computed(() => filteredItems.value.length)
  const totalPages = computed(() => Math.max(1, Math.ceil(totalItems.value / pageSize.value)))

  const paginatedItems = computed(() => {
    const start = (page.value - 1) * pageSize.value
    return filteredItems.value.slice(start, start + pageSize.value)
  })

  const hasActiveFilters = computed(() => {
    if (searchQuery.value.trim() !== '') return true
    return Object.keys(initialFilters).some((k) => filters[k] !== initialFilters[k])
  })

  const resetFilters = () => {
    searchQuery.value = ''
    Object.assign(filters, initialFilters)
    page.value = 1
  }

  watch([searchQuery, filters, pageSize], () => {
    page.value = 1
  }, { deep: true })

  watch(totalPages, (tp) => {
    if (page.value > tp) page.value = tp
  })

  return reactive({
    searchQuery,
    filters,
    page,
    pageSize,
    filteredItems,
    paginatedItems,
    totalItems,
    totalPages,
    hasActiveFilters,
    resetFilters
  })
}
