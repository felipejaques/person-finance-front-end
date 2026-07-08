export type TransactionType = "ENTRADA" | "SAIDA";

export interface Transaction {
  id: string;
  walletId: string;
  walletName: string;
  categoryId: string;
  categoryName: string;
  type: TransactionType;
  value: number;
  transactionDate: string;
  description?: string;
  settled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionRequest {
  walletId: string;
  categoryId: string;
  type: TransactionType;
  value: number;
  transactionDate: string;
  description?: string;
  settled?: boolean;
}
