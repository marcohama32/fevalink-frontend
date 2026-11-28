<script setup>
import { ref, watch } from 'vue'
import { formatNumberInput, parseNumberInput } from '../utils/currency'

const props = defineProps({
  modelValue: { type: [Number, String], default: '' },
  placeholder: { type: String, default: 'Ex: 1 500 000,00' },
  required: { type: Boolean, default: false },
  id: { type: String, default: undefined },
  inputClass: { type: String, default: '' }
})

const emit = defineEmits(['update:modelValue'])

const formatWithDecimals = (val) => {
  if (val === '' || val === null || val === undefined) return ''
  const num = Number(val)
  if (!Number.isFinite(num)) return ''
  const [intPart, decPart] = Math.abs(num).toFixed(2).split('.')
  return `${intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')},${decPart}`
}

const displayValue = ref(formatWithDecimals(props.modelValue))
const isFocused = ref(false)

watch(() => props.modelValue, (val) => {
  if (isFocused.value) return
  displayValue.value = formatWithDecimals(val)
})

const onInput = (e) => {
  const formatted = formatNumberInput(e.target.value)
  displayValue.value = formatted
  e.target.value = formatted
  emit('update:modelValue', parseNumberInput(formatted))
}

const onBlur = () => {
  isFocused.value = false
  if (props.modelValue !== '' && props.modelValue !== null && props.modelValue !== undefined) {
    displayValue.value = formatWithDecimals(props.modelValue)
  }
}
</script>

<template>
  <input
    type="text"
    inputmode="decimal"
    :id="id"
    :class="inputClass"
    :value="displayValue"
    :placeholder="placeholder"
    :required="required"
    @focus="isFocused = true"
    @input="onInput"
    @blur="onBlur"
  />
</template>
