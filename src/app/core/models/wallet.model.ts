export interface Wallet {
  id: string;
  userId: string;
  bankId?: string;
  bankName?: string;
  bankIds: string[];
  bankNames: string[];
  name: string;
  type: string;
  initialBalance: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WalletRequest {
  bankIds: string[];
  name: string;
  type: string;
  initialBalance: number;
  active?: boolean;
}
