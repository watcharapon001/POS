import Dexie, { Table } from 'dexie';

export interface LocalOrder {
  id?: number;
  total_amount: number;
  payment_method: string;
  items: any[];
  branch_id: string;
  discount_id?: string;
  discount_amount?: number;
  customer_id?: string;
  shift_id?: string;
  status: 'pending' | 'synced';
  created_at: string;
}

export class PosDatabase extends Dexie {
  orders!: Table<LocalOrder>;

  constructor() {
    super('PosDatabase');
    this.version(1).stores({
      orders: '++id, status, created_at'
    });
  }
}

export const db = new PosDatabase();
