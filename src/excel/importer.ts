import ExcelJS from 'exceljs';
import type { Group, Product } from '../domain/types';
import { uid } from '../domain/types';
import { parseCents, parseGrams } from '../domain/money';
import { weightFromProductName } from '../domain/weight';
const norm=(v:unknown)=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[.]/g,'').replace(/\s+/g,' ').trim();
const cell=(v:any):any=>v&&typeof v==='object'&&'result'in v?v.result:v;
export function parseWeightFormula(v:unknown){const f=typeof v==='object'&&v&&'formula'in v?(v as any).formula:String(v??'');const m=f.match(/\*\s*([0-9]+(?:[.,][0-9]+)?)/);return m?parseGrams(m[1]):0;}
export async function importWorkbook(file:File){
 const wb=new ExcelJS.Workbook(); await wb.xlsx.load(await file.arrayBuffer()); const ws=wb.getWorksheet('Planilha1')??wb.worksheets[0]; if(!ws)throw Error('A planilha não contém abas.');
 let head=0, cols={code:1,name:3,pack:5,price:6,weight:8,group:0};
 for(let r=1;r<=Math.min(40,ws.rowCount);r++){const vals=ws.getRow(r).values as any[];const labels=vals.map(norm);const has=(re:RegExp)=>labels.findIndex(x=>re.test(x));const hits=[has(/codigo/),has(/quantidade/),has(/nome|produto|descricao/),has(/embalagem/),has(/vr unt|preco|valor unit/),has(/vr total/),has(/peso/)].filter(x=>x>0); if(hits.length>=3){head=r; const ix=(re:RegExp,def:number)=>{const i=labels.findIndex(x=>re.test(x));return i>0?i:def}; cols={code:ix(/codigo/,1),name:ix(/nome|produto|descricao/,3),pack:ix(/embalagem/,5),price:ix(/vr unt|preco|valor unit/,6),weight:ix(/peso/,8),group:ix(/grupo|categoria/,0)};break;}}
 if(!head)throw Error('Não encontrei o cabeçalho. Confira se a planilha tem Código, Produto e Preço.');
 const groups:Group[]=[],products:Product[]=[];let current:Group|null=null; const byName=new Map<string,Group>();
 for(let r=head+1;r<=ws.rowCount;r++){const row=ws.getRow(r);const vals=row.values as any[]; if(vals.some(v=>norm(cell(v)).includes('total')))break; const name=String(cell(row.getCell(cols.name).value)??'').replace(/\s+/g,' ').trim();const code=String(cell(row.getCell(cols.code).value)??'').trim();const priceV=cell(row.getCell(cols.price).value); const price=typeof priceV==='number'?Math.round(priceV*100):parseCents(String(priceV??'').replace(/[^\d.,-]/g,''));
  if(!code&&!price&&name){const g={id:uid(),name,order:groups.length};groups.push(g);byName.set(norm(name),g);current=g;continue;} if(!name||!price)continue;
  const groupCell=cols.group?String(cell(row.getCell(cols.group).value)??'').trim():'';if(groupCell){current=byName.get(norm(groupCell))??{id:uid(),name:groupCell,order:groups.length};if(!byName.has(norm(groupCell))){groups.push(current);byName.set(norm(groupCell),current);}}
  if(!current){current={id:uid(),name:'Sem grupo',order:groups.length};groups.push(current);}
  let grams=weightFromProductName(name)??0; const weightCell=cell(row.getCell(cols.weight).value);if(!grams){if(typeof weightCell==='number'&&weightCell>0)grams=parseGrams(String(weightCell));else grams=parseWeightFormula(row.getCell(cols.weight).value);}
  products.push({id:uid(),code,name,groupId:current.id,packaging:String(cell(row.getCell(cols.pack).value)||'CAIXA'),priceCents:price,weightGrams:grams,active:true,order:products.length});
 }
 if(!products.length)throw Error('Não encontrei produtos com nome e preço.'); return {groups,products};
}
