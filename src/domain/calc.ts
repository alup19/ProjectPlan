import type { OrderLine } from './types';
export function lineTotalCents(line: Pick<OrderLine,'quantity'|'unitPriceCents'>) { return line.quantity * line.unitPriceCents; }
export function lineWeightGrams(line: Pick<OrderLine,'quantity'|'weightGrams'>) { return line.quantity * line.weightGrams; }
export function totals(lines: OrderLine[]) { return lines.reduce((t,l)=>({boxes:t.boxes+l.quantity,valueCents:t.valueCents+lineTotalCents(l),weightGrams:t.weightGrams+lineWeightGrams(l)}),{boxes:0,valueCents:0,weightGrams:0}); }
