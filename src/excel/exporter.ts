import ExcelJS from 'exceljs';
import type { Order, Settings } from '../domain/types';
import { lineTotalCents, totals } from '../domain/calc';

const grid = {
  top: { style: 'thin' as const, color: { argb: 'FF000000' } },
  bottom: { style: 'thin' as const, color: { argb: 'FF000000' } },
  left: { style: 'thin' as const, color: { argb: 'FF000000' } },
  right: { style: 'thin' as const, color: { argb: 'FF000000' } },
};
const setNumFmt = (cell: ExcelJS.Cell, numFmt: string) => {
  cell.style = { ...cell.style, numFmt };
};

export async function exportOrderFallback(order: Order, settings: Settings) {
  const wb = new ExcelJS.Workbook();
  wb.creator = settings.supplierName;
  wb.subject = `Pedido ${order.number}`;
  const ws = wb.addWorksheet('Pedido');

  // Proporções alinhadas à planilha enviada: nome ocupa a maior parte da largura.
  ws.columns = [
    { width: 13.5 }, { width: 12.7 }, { width: 38 }, { width: 18 },
    { width: 11.5 }, { width: 13 }, { width: 13 }, { width: 10 },
  ];
  ws.properties.defaultRowHeight = 15;
  ws.views = [{ state: 'frozen', ySplit: 8 }];
  ws.pageSetup = {
    paperSize: 9,
    orientation: 'portrait',
    fitToPage: true,
    fitToWidth: 1,
    fitToHeight: 0,
    margins: { left: 0.2, right: 0.2, top: 0.35, bottom: 0.35, header: 0.15, footer: 0.15 },
  };

  ws.mergeCells('A1:H1');
  const title = ws.getCell('A1');
  title.value = settings.orderTitle;
  title.font = { name: 'Arial', size: 11, bold: true };
  title.alignment = { horizontal: 'left', vertical: 'middle' };
  title.border = { top: { style: 'medium', color: { argb: 'FF1F4E79' } } };

  const date = new Date(`${order.date}T12:00:00`);
  const fields: [string, string][] = [
    ['Data:', Number.isNaN(date.getTime()) ? order.date : date.toLocaleDateString('pt-BR')],
    ['Cliente:', order.clientSnapshot.name || ''],
    ['Endereco:', order.clientSnapshot.address || ''],
    ['Cnpj:', order.clientSnapshot.cnpj || ''],
    ['Insc. Est.:', order.clientSnapshot.stateReg || ''],
    ['Tel/E-mail:', order.clientSnapshot.contact || ''],
  ];
  fields.forEach(([label, value], index) => {
    const rowNumber = index + 2;
    ws.mergeCells(`A${rowNumber}:H${rowNumber}`);
    const cell = ws.getCell(`A${rowNumber}`);
    cell.value = value ? `${label} ${value}` : label;
    cell.font = { name: 'Arial', size: 10 };
    cell.alignment = { vertical: 'middle', horizontal: 'left' };
    cell.border = { bottom: { style: 'thin', color: { argb: 'FF000000' } } };
  });

  const headerRow = 8;
  ['Código', 'Quantidade', 'Nome do produto', '', 'Embalagem', 'Vr. Unt', 'Vr. Total', 'Peso kg']
    .forEach((value, index) => { ws.getCell(headerRow, index + 1).value = value; });
  ws.mergeCells(`C${headerRow}:D${headerRow}`);
  const header = ws.getRow(headerRow);
  header.font = { name: 'Arial', size: 10, bold: true };
  header.alignment = { vertical: 'middle' };
  header.eachCell({ includeEmpty: true }, cell => { cell.border = grid; });

  let rowNumber = headerRow + 1;
  const lines = order.lines.filter(line => settings.exportZeroLines || line.quantity > 0);
  const groupNames = [...new Set(lines.map(line => line.groupName || 'Sem grupo'))];

  for (const groupName of groupNames) {
    ws.mergeCells(`C${rowNumber}:D${rowNumber}`);
    const groupCell = ws.getCell(`C${rowNumber}`);
    groupCell.value = groupName;
    groupCell.font = { name: 'Arial', size: 10, color: { argb: 'FFFF0000' } };
    groupCell.alignment = { vertical: 'middle', horizontal: 'left' };
    ws.getRow(rowNumber).eachCell({ includeEmpty: true }, cell => { cell.border = grid; });
    rowNumber++;

    for (const line of lines.filter(item => (item.groupName || 'Sem grupo') === groupName)) {
      ws.getCell(`A${rowNumber}`).value = line.code;
      ws.getCell(`A${rowNumber}`).numFmt = '@';
      ws.getCell(`B${rowNumber}`).value = line.quantity;
      setNumFmt(ws.getCell(`B${rowNumber}`), 'General');
      ws.getCell(`C${rowNumber}`).value = line.name;
      ws.mergeCells(`C${rowNumber}:D${rowNumber}`);
      ws.getCell(`E${rowNumber}`).value = line.packaging || 'CAIXA';
      ws.getCell(`F${rowNumber}`).value = line.unitPriceCents / 100;
      ws.getCell(`G${rowNumber}`).value = {
        formula: `B${rowNumber}*F${rowNumber}`,
        result: lineTotalCents(line) / 100,
      };
      ws.getCell(`H${rowNumber}`).value = {
        formula: `B${rowNumber}*${(line.weightGrams / 1000).toString()}`,
        result: (line.quantity * line.weightGrams) / 1000,
      };
      setNumFmt(ws.getCell(`H${rowNumber}`), '0.00');

      const productRow = ws.getRow(rowNumber);
      productRow.font = { name: 'Arial', size: 10 };
      productRow.alignment = { vertical: 'middle' };
      productRow.eachCell({ includeEmpty: true }, cell => { cell.border = grid; });
      ws.getCell(`B${rowNumber}`).alignment = { horizontal: 'right', vertical: 'middle' };
      ws.getCell(`F${rowNumber}`).numFmt = '"R$" #,##0.00';
      ws.getCell(`G${rowNumber}`).numFmt = '"R$" #,##0.00';
      ws.getCell(`F${rowNumber}`).alignment = { horizontal: 'right', vertical: 'middle' };
      ws.getCell(`G${rowNumber}`).alignment = { horizontal: 'right', vertical: 'middle' };
      ws.getCell(`H${rowNumber}`).alignment = { horizontal: 'right', vertical: 'middle' };
      rowNumber++;
    }
  }

  const totalsRow = rowNumber;
  const orderTotals = totals(order.lines);
  ws.getCell(`A${totalsRow}`).value = 'TOTAL CX';
  ws.getCell(`B${totalsRow}`).value = {
    formula: `SUM(B${headerRow + 1}:B${totalsRow - 1})`,
    result: orderTotals.boxes,
  };
  setNumFmt(ws.getCell(`B${totalsRow}`), 'General');
  ws.getCell(`G${totalsRow}`).value = {
    formula: `SUM(G${headerRow + 1}:G${totalsRow - 1})`,
    result: orderTotals.valueCents / 100,
  };
  ws.getCell(`H${totalsRow}`).value = {
    formula: `SUM(H${headerRow + 1}:H${totalsRow - 1})`,
    result: orderTotals.weightGrams / 1000,
  };
  const totalRow = ws.getRow(totalsRow);
  totalRow.font = { name: 'Arial', size: 10, bold: true };
  totalRow.eachCell({ includeEmpty: true }, cell => { cell.border = grid; });
  ws.getCell(`B${totalsRow}`).alignment = { horizontal: 'right', vertical: 'middle' };
  ws.getCell(`G${totalsRow}`).numFmt = '"R$" #,##0.00';
  ws.getCell(`G${totalsRow}`).alignment = { horizontal: 'right', vertical: 'middle' };
  setNumFmt(ws.getCell(`H${totalsRow}`), '0.00');
  ws.getCell(`H${totalsRow}`).alignment = { horizontal: 'right', vertical: 'middle' };

  if (order.notes) {
    const notesRow = totalsRow + 1;
    ws.mergeCells(`A${notesRow}:H${notesRow}`);
    ws.getCell(`A${notesRow}`).value = `Observações: ${order.notes}`;
    ws.getCell(`A${notesRow}`).font = { name: 'Arial', size: 10 };
  }
  ws.autoFilter = { from: 'A8', to: `H${Math.max(headerRow, totalsRow - 1)}` };
  return wb.xlsx.writeBuffer();
}

export async function exportOrder(order: Order, settings: Settings, templateData?: ArrayBuffer) {
  if (!templateData) return exportOrderFallback(order, settings);

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(templateData);
  wb.creator = settings.supplierName;
  wb.subject = `Pedido ${order.number}`;
  const ws = wb.getWorksheet('Planilha1');
  if (!ws) return exportOrderFallback(order, settings);

  // Dá espaço ao rótulo TOTAL CX e evita cortar valores monetários.
  [13.5, 12.7, 38, 18, 11.5, 13, 13, 10].forEach((width, index) => {
    ws.getColumn(index + 1).width = width;
  });

  ws.getCell('A1').value = settings.orderTitle;
  const date = new Date(`${order.date}T12:00:00`);
  const values = [
    ['Data:', Number.isNaN(date.getTime()) ? order.date : date.toLocaleDateString('pt-BR')],
    ['Cliente:', order.clientSnapshot.name || ''],
    ['Endereco:', order.clientSnapshot.address || ''],
    ['Cnpj:', order.clientSnapshot.cnpj || ''],
    ['Insc. Est.:', order.clientSnapshot.stateReg || ''],
    ['Tel/E-mail:', order.clientSnapshot.contact || ''],
  ];
  values.forEach(([label, value], index) => {
    ws.getCell(index + 2, 1).value = value ? `${label} ${value}` : label;
  });

  const byCode = new Map(order.lines.map(line => [String(line.code).trim(), line]));
  const templateCodes = new Set<string>();
  const productRows: { row: number; code: string }[] = [];
  const groupRows: number[] = [];
  for (let row = 9; row <= ws.rowCount; row++) {
    const code = String(ws.getCell(row, 1).value ?? '').trim();
    const name = String(ws.getCell(row, 3).value ?? '').trim();
    if (code.toUpperCase() === 'TOTAL CX') continue;
    if (code) {
      templateCodes.add(code);
      productRows.push({ row, code });
    } else if (name && !name.toUpperCase().includes('TOTAL')) {
      groupRows.push(row);
    }
  }
  if (order.lines.some(line => !templateCodes.has(String(line.code).trim()))) {
    return exportOrderFallback(order, settings);
  }

  const visibleByGroup = new Map<number, number>();
  for (const { row, code } of productRows) {
    const line = byCode.get(code);
    if (!line) {
      ws.getRow(row).hidden = true;
      continue;
    }
    const hidden = !settings.exportZeroLines && line.quantity === 0;
    ws.getRow(row).hidden = hidden;
    if (!hidden) {
      const groupRow = [...groupRows].reverse().find(candidate => candidate < row);
      if (groupRow !== undefined) visibleByGroup.set(groupRow, (visibleByGroup.get(groupRow) ?? 0) + 1);
    }
    ws.getCell(row, 1).value = line.code;
    ws.getCell(row, 2).value = line.quantity;
    setNumFmt(ws.getCell(row, 2), 'General');
    ws.getCell(row, 3).value = line.name;
    ws.getCell(row, 5).value = line.packaging || 'CAIXA';
    ws.getCell(row, 6).value = line.unitPriceCents / 100;
    ws.getCell(row, 7).value = { formula: `B${row}*F${row}`, result: lineTotalCents(line) / 100 };
    ws.getCell(row, 8).value = {
      formula: `B${row}*${(line.weightGrams / 1000).toString()}`,
      result: (line.quantity * line.weightGrams) / 1000,
    };
    setNumFmt(ws.getCell(row, 8), '0.00');
  }

  for (const groupRow of groupRows) {
    const firstLine = productRows
      .filter(product => product.row > groupRow)
      .find(product => groupRows.every(next => next <= groupRow || next > product.row));
    const groupName = firstLine ? byCode.get(firstLine.code)?.groupName : undefined;
    if (groupName) ws.getCell(groupRow, 3).value = groupName;
    ws.getRow(groupRow).hidden = !visibleByGroup.has(groupRow);
  }

  const totalRow = Array.from({ length: ws.rowCount }, (_, i) => i + 1)
    .find(row => String(ws.getCell(row, 1).value ?? '').trim().toUpperCase() === 'TOTAL CX');
  if (totalRow) {
    const lastProductRow = Math.max(...productRows.map(product => product.row), 9);
    const orderTotals = totals(order.lines);
    ws.getCell(totalRow, 2).value = {
      formula: `SUM(B9:B${lastProductRow})`,
      result: orderTotals.boxes,
    };
    setNumFmt(ws.getCell(totalRow, 2), 'General');
    ws.getCell(totalRow, 7).value = {
      formula: `SUM(G9:G${lastProductRow})`,
      result: orderTotals.valueCents / 100,
    };
    ws.getCell(totalRow, 8).value = {
      formula: `SUM(H9:H${lastProductRow})`,
      result: orderTotals.weightGrams / 1000,
    };
    setNumFmt(ws.getCell(totalRow, 8), '0.00');
  }
  // Mantém o cálculo de peso nas linhas do modelo, inclusive nos produtos zerados.
  if (totalRow) {
    for (let row = 9; row < totalRow; row++) {
      if (!groupRows.includes(row) && !productRows.some(product => product.row === row)) {
        ws.getCell(row, 8).value = 0;
        setNumFmt(ws.getCell(row, 8), '0.00');
      }
    }
  }
  const notesRow = totalRow ? totalRow + 1 : ws.rowCount + 1;
  if (order.notes) {
    ws.mergeCells(`A${notesRow}:H${notesRow}`);
    ws.getCell(`A${notesRow}`).value = `Observações: ${order.notes}`;
  }
  return wb.xlsx.writeBuffer();
}

export function safeFilename(name: string) {
  return name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\\/:*?"<>|]/g, '-').slice(0, 80);
}
