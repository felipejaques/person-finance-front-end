import { Component, OnInit } from "@angular/core";
import { MessageService } from "primeng/api";
import { forkJoin } from "rxjs";
import { CreditCard, CreditCardInvoice } from "../../core/models/credit-card.model";
import { Transaction } from "../../core/models/transaction.model";
import { Wallet } from "../../core/models/wallet.model";
import { CreditCardApiService } from "../../core/services/credit-card-api.service";
import { TransactionApiService } from "../../core/services/transaction-api.service";
import { WalletApiService } from "../../core/services/wallet-api.service";
import { MonthFilterChange } from "../../shared/components/month-filter/month-filter.component";

interface WalletSummaryItem {
  walletId: string;
  walletName: string;
  bankName: string;
  initialBalance: number;
  totalIncome: number;
  totalExpense: number;
  currentValue: number;
}

interface OpenCreditCardSummaryItem {
  creditCardId: string;
  creditCardName: string;
  bankName: string;
  openInvoicesCount: number;
  nextDueDate: string;
  openTotalAmount: number;
}

@Component({
  selector: "app-wallet-summary",
  templateUrl: "./wallet-summary.component.html",
  styleUrls: ["./wallet-summary.component.scss"]
})
export class WalletSummaryComponent implements OnInit {
  public summaryItems: WalletSummaryItem[] = [];
  public openCreditCardItems: OpenCreditCardSummaryItem[] = [];
  public loading = false;
  public totalCurrentValue = 0;
  public totalOpenInvoicesAmount = 0;
  public startDate = "";
  public endDate = "";
  public selectedMonth: number | null = null;
  public selectedYear: number | null = null;

  public constructor(
    private readonly walletApiService: WalletApiService,
    private readonly transactionApiService: TransactionApiService,
    private readonly creditCardApiService: CreditCardApiService,
    private readonly messageService: MessageService
  ) {}

  public ngOnInit(): void {
    return;
  }

  public onMonthFilterChange(filter: MonthFilterChange): void {
    this.startDate = filter.startDate;
    this.endDate = filter.endDate;
    this.selectedMonth = filter.month;
    this.selectedYear = filter.year;
    this.loadSummary();
  }

  public loadSummary(): void {
    this.loading = true;

    forkJoin({
      wallets: this.walletApiService.list(),
      transactions: this.transactionApiService.list({
        startDate: this.startDate,
        endDate: this.endDate
      }),
      creditCards: this.creditCardApiService.list()
    }).subscribe({
      next: ({ wallets, transactions, creditCards }) => {
        this.summaryItems = this.buildSummary(wallets, transactions);
        this.totalCurrentValue = this.summaryItems.reduce((acc, item) => acc + item.currentValue, 0);
        this.loadOpenCreditCardSummary(creditCards);
      },
      error: (error) => {
        this.messageService.add({
          severity: "error",
          summary: "Erro",
          detail: error?.error?.message || "Falha ao carregar dados do resumo de carteiras."
        });
        this.loading = false;
      }
    });
  }

  private buildSummary(wallets: Wallet[], transactions: Transaction[]): WalletSummaryItem[] {
    return wallets
      .map((wallet) => {
        const walletTransactions = transactions.filter((t) => t.walletId === wallet.id);
        const totalIncome = walletTransactions
          .filter((t) => t.type === "ENTRADA")
          .reduce((acc, t) => acc + t.value, 0);
        const totalExpense = walletTransactions
          .filter((t) => t.type === "SAIDA")
          .reduce((acc, t) => acc + t.value, 0);

        return {
          walletId: wallet.id,
          walletName: wallet.name,
          bankName: wallet.bankName || "-",
          initialBalance: wallet.initialBalance,
          totalIncome,
          totalExpense,
          currentValue: wallet.initialBalance + totalIncome - totalExpense
        };
      })
      .sort((a, b) => b.currentValue - a.currentValue);
  }

  private loadOpenCreditCardSummary(creditCards: CreditCard[]): void {
    if (creditCards.length === 0) {
      this.openCreditCardItems = [];
      this.totalOpenInvoicesAmount = 0;
      this.loading = false;
      return;
    }

    const invoiceRequests = creditCards.map((cc) => this.creditCardApiService.listInvoices(cc.id));
    forkJoin(invoiceRequests).subscribe({
      next: (invoicesByCard) => {
        this.openCreditCardItems = this.buildOpenCreditCardSummary(creditCards, invoicesByCard);
        this.totalOpenInvoicesAmount = this.openCreditCardItems.reduce(
          (acc, item) => acc + item.openTotalAmount, 0
        );
        this.loading = false;
      },
      error: (error) => {
        this.openCreditCardItems = [];
        this.totalOpenInvoicesAmount = 0;
        this.messageService.add({
          severity: "error",
          summary: "Erro",
          detail: error?.error?.message || "Falha ao carregar faturas de cartões em aberto."
        });
        this.loading = false;
      }
    });
  }

  private buildOpenCreditCardSummary(
    creditCards: CreditCard[],
    invoicesByCard: CreditCardInvoice[][]
  ): OpenCreditCardSummaryItem[] {
    return creditCards
      .map((creditCard, index) => {
        const openInvoices = (invoicesByCard[index] || []).filter(
          (invoice) => invoice.status === "OPEN" && this.isInvoiceInSelectedMonth(invoice)
        );

        if (openInvoices.length === 0) {
          return null;
        }

        const openTotalAmount = openInvoices.reduce(
          (acc, invoice) => acc + invoice.totalAmount, 0
        );
        const nextDueDate = [...openInvoices]
          .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0].dueDate;

        return {
          creditCardId: creditCard.id,
          creditCardName: creditCard.name,
          bankName: creditCard.bankName,
          openInvoicesCount: openInvoices.length,
          nextDueDate,
          openTotalAmount
        };
      })
      .filter((item): item is OpenCreditCardSummaryItem => item !== null)
      .sort((a, b) => b.openTotalAmount - a.openTotalAmount);
  }

  private isInvoiceInSelectedMonth(invoice: CreditCardInvoice): boolean {
    if (this.selectedMonth === null || this.selectedYear === null) {
      return true;
    }
    return invoice.referenceYear === this.selectedYear && (invoice.referenceMonth - 1) === this.selectedMonth;
  }
}
