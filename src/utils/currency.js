export function formatPrice(value) {
  const num = Number(value)
  if (!Number.isFinite(num)) return '0,00 MT'
  const sign = num < 0 ? '-' : ''
  const [intPart, decPart] = Math.abs(num).toFixed(2).split('.')
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
  return `${sign}${grouped},${decPart} MT`
}

export function formatNumberInput(value) {
  if (value === '' || value === null || value === undefined) return ''
  const str = String(value).replace('.', ',').replace(/[^\d,]/g, '')
  if (!str) return ''
  const commaIdx = str.indexOf(',')
  const intDigits = (commaIdx >= 0 ? str.slice(0, commaIdx) : str).replace(/\D/g, '')
  const groupedInt = intDigits.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
  if (commaIdx === -1) return groupedInt
  const decDigits = str.slice(commaIdx + 1).replace(/\D/g, '').slice(0, 2)
  return `${groupedInt || '0'},${decDigits}`
}

export function parseNumberInput(raw) {
  const str = String(raw || '').replace(/\./g, ',').replace(/[^\d,]/g, '')
  if (!str) return ''
  const commaIdx = str.indexOf(',')
  if (commaIdx === -1) return Number(str)
  const intPart = str.slice(0, commaIdx) || '0'
  const decPart = str.slice(commaIdx + 1).replace(/,/g, '').slice(0, 2)
  if (!decPart) return Number(intPart)
  return Number(`${intPart}.${decPart}`)
}
