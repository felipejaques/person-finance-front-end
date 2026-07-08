import { Component, OnInit } from "@angular/core";
import { MessageService } from "primeng/api";
import { Category } from "../../core/models/category.model";
import { Transaction, TransactionRequest, TransactionType } from "../../core/models/transaction.model";
import { Wallet } from "../../core/models/wallet.model";
import { CategoryApiService } from "../../core/services/category-api.service";
import { TransactionApiService } from "../../core/services/transaction-api.service";
import { WalletApiService } from "../../core/services/wallet-api.service";
import { MonthFilterChange } from "../../shared/components/month-filter/month-filter.component";

@Component({
  selector: "app-transactions",
  templateUrl: "./transactions.component.html",
  styleUrls: ["./transactions.component.scss"]
})
export class TransactionsComponent implements OnInit {
  public transactions: Transaction[] = [];
  public wallets: Wallet[] = [];
  public categories: Category[] = [];
  public loading = false;
  public createModalVisible = false;
  public editModalVisible = false;
  public editingTransactionId = "";

  public filters: {
    startDate?: string;
    endDate?: string;
    walletId?: string;
    categoryId?: string;
    type?: TransactionType;
  } = {};

  public form: TransactionRequest = {
    walletId: "",
    categoryId: "",
    type: "SAIDA",
    value: 0,
    transactionDate: new Date().toISOString().slice(0, 10),
    description: "",
    settled: true
  };

  public constructor(
    private readonly transactionApiService: TransactionApiService,
    private readonly walletApiService: WalletApiService,
    private readonly categoryApiService: CategoryApiService,
    private readonly messageService: MessageService
  ) {}

  public ngOnInit(): void {
    this.loadDependencies();
  }

  public onMonthFilterChange(filter: MonthFilterChange): void {
    this.filters.startDate = filter.startDate;
    this.filters.endDate = filter.endDate;
    this.loadTransactions();
  }

  public loadDependencies(): void {
    this.walletApiService.list().subscribe({
      next: (wallets) => {
        this.wallets = wallets;
        if (!this.form.walletId && wallets.length > 0) {
          this.form.walletId = wallets[0].id;
        }
      }
    });

    this.categoryApiService.list().subscribe({
      next: (categories) => {
        this.categories = categories;
        if (!this.form.categoryId && categories.length > 0) {
          this.form.categoryId = categories[0].id;
        }
      }
    });
  }

  public loadTransactions(): void {
    this.loading = true;
    this.transactionApiService.list(this.filters).subscribe({
      next: (transactions) => {
        this.transactions = transactions;
        this.loading = false;
      },
      error: (error) => {
        this.messageService.add({
          severity: "error",
          summary: "Erro",
          detail: error?.error?.message || "Falha ao carregar movimentações."
        });
        this.loading = false;
      }
    });
  }

  public openCreateModal(): void {
    this.resetForm();
    this.createModalVisible = true;
  }

  public openEditModal(transaction: Transaction): void {
    this.editingTransactionId = transaction.id;
    this.form = {
      walletId: transaction.walletId,
      categoryId: transaction.categoryId,
      type: transaction.type,
      value: transaction.value,
      transactionDate: this.getDateValue(transaction.transactionDate),
      description: transaction.description || "",
      settled: transaction.settled
    };
    this.editModalVisible = true;
  }

  public closeCreateModal(): void {
    this.createModalVisible = false;
  }

  public closeEditModal(): void {
    this.editModalVisible = false;
    this.editingTransactionId = "";
  }

  public createTransaction(): void {
    this.transactionApiService.create(this.form).subscribe({
      next: () => {
        this.messageService.add({
          severity: "success",
          summary: "Sucesso",
          detail: "Movimentação criada com sucesso."
        });
        this.closeCreateModal();
        this.resetForm();
        this.loadTransactions();
      },
      error: (error) => {
        this.messageService.add({
          severity: "error",
          summary: "Erro",
          detail: error?.error?.message || "Falha ao criar movimentação."
        });
      }
    });
  }

  public updateTransaction(): void {
    if (!this.editingTransactionId) {
      return;
    }

    this.transactionApiService.update(this.editingTransactionId, this.form).subscribe({
      next: () => {
        this.messageService.add({
          severity: "success",
          summary: "Sucesso",
          detail: "Movimentação atualizada com sucesso."
        });
        this.closeEditModal();
        this.loadTransactions();
      },
      error: (error) => {
        this.messageService.add({
          severity: "error",
          summary: "Erro",
          detail: error?.error?.message || "Falha ao atualizar movimentação."
        });
      }
    });
  }

  public deleteTransaction(transactionId: string): void {
    this.transactionApiService.delete(transactionId).subscribe({
      next: () => {
        this.messageService.add({
          severity: "success",
          summary: "Sucesso",
          detail: "Movimentação excluída com sucesso."
        });
        this.loadTransactions();
      },
      error: (error) => {
        this.messageService.add({
          severity: "error",
          summary: "Erro",
          detail: error?.error?.message || "Falha ao excluir movimentação."
        });
      }
    });
  }

  private resetForm(): void {
    this.form = {
      walletId: this.form.walletId || (this.wallets[0]?.id || ""),
      categoryId: this.form.categoryId || (this.categories[0]?.id || ""),
      type: "SAIDA",
      value: 0,
      transactionDate: new Date().toISOString().slice(0, 10),
      description: "",
      settled: true
    };
  }

  private getDateValue(date: string): string {
    return date ? date.slice(0, 10) : new Date().toISOString().slice(0, 10);
  }
}
