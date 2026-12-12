export function safeFilename(name:string){return name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\\/:*?"<>|]/g,'-').slice(0,80)}
