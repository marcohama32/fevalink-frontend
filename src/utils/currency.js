export function formatPrice(value) {
  const num = Number(value)
  if (!Number.isFinite(num)) return '0 MT'
  const fixed = Number.isInteger(num) ? String(num) : num.toFixed(2).replace('.', ',')
  const [intPart, decPart] = fixed.split(',')
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
  return decPart !== undefined ? `${grouped},${decPart} MT` : `${grouped} MT`
}

export function formatNumberInput(value) {
  if (value === '' || value === null || value === undefined) return ''
  const digits = String(value).replace(/\D/g, '')
  if (!digits) return ''
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
}

export function parseNumberInput(raw) {
  const digits = String(raw || '').replace(/\D/g, '')
  return digits ? Number(digits) : ''
}
