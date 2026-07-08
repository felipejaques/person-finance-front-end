export interface Bank {
  id: string;
  code: string;
  name: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BankRequest {
  code: string;
  name: string;
  active?: boolean;
}
