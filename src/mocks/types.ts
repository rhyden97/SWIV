export interface LotRecord {
  id: string;
  productoId: string;
  lote: string;
  cantidad: number;
  venceEn: string;
}

export interface InMemoryDb {
  products: import("@/lib/contracts").Product[];
  customers: import("@/lib/contracts").Customer[];
  suppliers: import("@/lib/contracts").Supplier[];
  users: import("@/lib/contracts").User[];
  sales: import("@/lib/contracts").Sale[];
  purchases: import("@/lib/contracts").Purchase[];
  areas: import("@/lib/contracts").Area[];
  auditRecords: import("@/lib/contracts").AuditRecord[];
  countTasks: import("@/lib/contracts").CountTask[];
  movements: import("@/lib/contracts").Movement[];
  lots: LotRecord[];
}
