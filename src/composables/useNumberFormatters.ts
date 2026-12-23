export function useNumberFormatters() {
  const formatToPlaces = (
    value: number,
    minimumFractionDigits: number,
    maximumFractionDigits: number,
  ): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'decimal',
      minimumFractionDigits,
      maximumFractionDigits,
    }).format(value)
  }

  const formatToPlaces4Max = (value: number): string => formatToPlaces(value, 0, 4)
  const formatToPlaces10Max = (value: number): string => formatToPlaces(value, 0, 10)
  const formatToPlaces2Fixed = (value: number): string => formatToPlaces(value, 2, 2)

  return { formatToPlaces4Max, formatToPlaces10Max, formatToPlaces2Fixed }
}
