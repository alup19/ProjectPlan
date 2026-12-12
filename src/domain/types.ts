export interface Group { id: string; name: string; order: number }
export interface Product { id: string; code: string; name: string; groupId: string | null; packaging: string; priceCents: number; weightGrams: number; active: boolean; order: number }
export interface Client { id: string; name: string; address?: string; cnpj?: string; stateReg?: string; contact?: string }
export interface OrderLine { productId: string; code: string; name: string; groupName: string; packaging: string; unitPriceCents: number; weightGrams: number; quantity: number }
export interface Order { id: string; number: number; date: string; clientSnapshot: Client; status: 'draft'|'exported'; lines: OrderLine[]; notes?: string; createdAt: string; updatedAt: string }
export interface Settings { id: 'settings'; supplierName: string; orderTitle: string; defaultShareText: string; exportFileNamePattern: string; exportZeroLines: boolean; theme: 'light'|'dark'|'auto'; fontSize: 'normal'|'large'; lastImportMeta?: {fileName:string; importedAt:string} }
export const uid = () => crypto.randomUUID();
