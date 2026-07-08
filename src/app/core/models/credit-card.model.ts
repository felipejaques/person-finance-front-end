export interface CreditCardInvoice {
  id: string;
  referenceYear: number;
  referenceMonth: number;
  periodStart: string;
  periodEnd: string;
  dueDate: string;
  totalAmount: number;
  status: "OPEN" | "CLOSED" | "PAID";
  paidAmount?: number;
  paidTransactionId?: string;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreditCard {
  id: string;
  userId: string;
  bankId: string;
  bankName: string;
  name: string;
  brand?: string;
  lastFourDigits?: string;
  creditLimit: number;
  closingDay: number;
  dueDay: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  currentInvoice?: CreditCardInvoice;
}

export interface CreditCardRequest {
  bankId: string;
  name: string;
  brand?: string;
  lastFourDigits?: string;
  creditLimit: number;
  closingDay: number;
  dueDay: number;
  active?: boolean;
}

export interface CreditCardExpense {
  id: string;
  creditCardId: string;
  invoiceId: string;
  purchaseGroupId: string;
  purchaseDate: string;
  description?: string;
  totalAmount: number;
  installmentAmount: number;
  installmentCount: number;
  installmentNumber: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreditCardPanelData {
  creditCardId: string;
  invoices: CreditCardInvoice[];
  selectedInvoiceId?: string;
  expensesByInvoiceId: { [invoiceId: string]: CreditCardExpense[] };
}

export interface CreditCardExpenseRequest {
  purchaseDate: string;
  description?: string;
  amount: number;
  installmentCount: number;
}

export interface CreditCardInvoicePaymentRequest {
  walletId: string;
  categoryId: string;
  paymentDate: string;
  amount?: number;
  description?: string;
}
