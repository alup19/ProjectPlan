import Dexie, { type Table } from 'dexie';
import type { Group, Product, Client, Order, Settings } from '../domain/types';
class OrdersDb extends Dexie {
  groups!: Table<Group,string>; products!: Table<Product,string>; clients!: Table<Client,string>; orders!: Table<Order,string>; settings!: Table<Settings,string>;
  constructor(){ super('pedidos-db'); this.version(1).stores({groups:'id,order',products:'id,code,groupId,active,order',clients:'id,name',orders:'id,number,date,status,updatedAt',settings:'id'}); }
}
export const db = new OrdersDb();
export async function persistStorage(){try{await navigator.storage?.persist?.();}catch{/* browser may not expose this */}}
