export function formatNumber(value: number) {
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export function formatPrice(value: number | undefined, zero = "Įskaičiuota") {
  if (value === undefined) return null;
  return value === 0 ? zero : `${formatNumber(value)} EUR`;
}

export function formatPriceWithCount(value: number | undefined, count: number, zero = "Įskaičiuota") {
  if (value=== undefined || isNaN(value)) return null;
  return value === 0 ? zero : `${formatNumber(count*value)} EUR`;
}