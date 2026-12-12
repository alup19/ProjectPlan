export const money = (cents:number) => new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(cents/100);
export const decimal = (value:string) => {const clean=value.trim().replace(/[^\d,.-]/g,'');return Number(clean.includes(',')?clean.replace(/\./g,'').replace(',','.'):clean)};
export const parseCents = (value:string) => Math.round(decimal(value)*100);
export const parseGrams = (value:string) => Math.round(decimal(value)*1000);
export const kg = (grams:number) => `${(grams/1000).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})} kg`;
