function numberPart(value: string) {
  const trimmed = value.trim();
  if (trimmed.includes(',')) return Number(trimmed.replace(/\./g, '').replace(',', '.'));
  return Number(trimmed);
}

/** Converts box contents such as 40x200g, 8000g, or 8kg into grams. */
export function parseBoxWeightGrams(value: string): number | undefined {
  const text = value.trim().toLowerCase().replace(/\s+/g, '');
  if (!text) return undefined;

  const contents = text.match(/^([\d.,]+)[x×*]([\d.,]+)g$/i);
  if (contents) {
    const count = numberPart(contents[1]);
    const gramsEach = numberPart(contents[2]);
    const result = Math.round(count * gramsEach);
    return Number.isFinite(result) && result > 0 ? result : undefined;
  }

  const kilograms = text.match(/^([\d.,]+)kg$/i);
  if (kilograms) {
    const result = Math.round(numberPart(kilograms[1]) * 1000);
    return Number.isFinite(result) && result > 0 ? result : undefined;
  }

  const grams = text.match(/^([\d.,]+)g?$/i);
  if (grams) {
    const result = Math.round(numberPart(grams[1]));
    return Number.isFinite(result) && result > 0 ? result : undefined;
  }

  return undefined;
}

export function weightFromProductName(name: string) {
  const match = name.match(/\b\d+\s*[x×*]\s*[\d.,]+\s*g\b/i);
  return match ? parseBoxWeightGrams(match[0]) : undefined;
}
