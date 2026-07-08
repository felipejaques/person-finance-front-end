import { Component, OnInit } from "@angular/core";
import { MessageService } from "primeng/api";
import { Bank } from "../../core/models/bank.model";
import { Category } from "../../core/models/category.model";
import {
  CreditCard,
  CreditCardExpense,
  CreditCardPanelData,
  CreditCardExpenseRequest,
  CreditCardInvoice,
  CreditCardInvoicePaymentRequest,
  CreditCardRequest
} from "../../core/models/credit-card.model";
import { Wallet } from "../../core/models/wallet.model";
import { BankApiService } from "../../core/services/bank-api.service";
import { CategoryApiService } from "../../core/services/category-api.service";
import { CreditCardApiService } from "../../core/services/credit-card-api.service";
import { WalletApiService } from "../../core/services/wallet-api.service";
import { MonthFilterChange } from "../../shared/components/month-filter/month-filter.component";

@Component({
  selector: "app-credit-cards",
  templateUrl: "./credit-cards.component.html",
  styleUrls: ["./credit-cards.component.scss"]
})
export class CreditCardsComponent implements OnInit {
  private readonly invoiceStatusMap: Record<string, string> = {
    OPEN: "Aberta",
    PAID: "Paga",
    OVERDUE: "Atrasada",
    CLOSED: "Fechada"
  };

  public cards: CreditCard[] = [];
  public invoicesByCardId: { [cardId: string]: CreditCardInvoice[] } = {};
  public expensesByCardId: { [cardId: string]: { [invoiceId: string]: CreditCardExpense[] } } = {};
  public selectedInvoiceByCardId: { [cardId: string]: string | null } = {};
  public expandedPanels: { [cardId: string]: boolean } = {};
  public banks: Bank[] = [];
  public wallets: Wallet[] = [];
  public expenseCategories: Category[] = [];
  public loading = false;
  public loadingPanelByCardId: { [cardId: string]: boolean } = {};
  public loadingInvoices = false;
  public loadingExpenses = false;
  public panelErrorByCardId: { [cardId: string]: string } = {};
  public showModal = false;
  public showExpenseModal = false;
  public showPaymentModal = false;
  public editingCardId: string | null = null;
  public selectedCardId: string | null = null;
  public selectedInvoiceId: string | null = null;
  public selectedFilterMonth: number | null = null;
  public selectedFilterYear: number | null = null;

  public form: CreditCardRequest = this.createDefaultForm();
  public expenseForm: CreditCardExpenseRequest = this.createDefaultExpenseForm();
  public paymentForm: CreditCardInvoicePaymentRequest = this.createDefaultPaymentForm();

  public constructor(
    private readonly creditCardApiService: CreditCardApiService,
    private readonly bankApiService: BankApiService,
    private readonly walletApiService: WalletApiService,
    private readonly categoryApiService: CategoryApiService,
    private readonly messageService: MessageService
  ) {}

  public ngOnInit(): void {
    this.loadBanks();
    this.loadPaymentDependencies();
    this.loadCards();
  }

  public loadBanks(): void {
    this.bankApiService.list().subscribe({
      next: (banks) => {
        this.banks = banks;
        if (!this.form.bankId && banks.length > 0) {
          this.form.bankId = banks[0].id;
        }
      }
    });
  }

  public loadCards(): void {
    this.loading = true;
    this.creditCardApiService.list().subscribe({
      next: (cards) => {
        this.cards = cards;
        this.loading = false;
        this.resetPanelState();
        if (cards.length > 0) {
          const firstCardId = cards[0].id;
          this.selectedCardId = firstCardId;
          this.expandedPanels[firstCardId] = true;
          this.loadPanelData(firstCardId);
        } else {
          this.selectedCardId = null;
          this.selectedInvoiceId = null;
        }
      },
      error: (error) => {
        this.messageService.add({
          severity: "error",
          summary: "Erro",
          detail: error?.error?.message || "Falha ao carregar cartões de crédito."
        });
        this.loading = false;
      }
    });
  }

  public loadPaymentDependencies(): void {
    this.walletApiService.list().subscribe({
      next: (wallets) => {
        this.wallets = wallets;
        if (!this.paymentForm.walletId && wallets.length > 0) {
          this.paymentForm.walletId = wallets[0].id;
        }
      }
    });

    this.categoryApiService.list().subscribe({
      next: (categories) => {
        this.expenseCategories = categories.filter(category => category.type === "DESPESA");
        if (!this.paymentForm.categoryId && this.expenseCategories.length > 0) {
          this.paymentForm.categoryId = this.expenseCategories[0].id;
        }
      }
    });
  }

  public openModal(): void {
    this.showModal = true;
  }

  public openExpenseModal(): void {
    if (!this.selectedCardId) {
      this.messageService.add({
        severity: "warn",
        summary: "Atenção",
        detail: "Selecione um cartão para lançar a compra."
      });
      return;
    }
    this.showExpenseModal = true;
    this.expenseForm = this.createDefaultExpenseForm();
  }

  public openExpenseModalForCard(cardId: string): void {
    this.selectedCardId = cardId;
    this.openExpenseModal();
  }

  public openPaymentModal(invoice: CreditCardInvoice): void {
    if (!this.selectedCardId) {
      this.messageService.add({
        severity: "warn",
        summary: "Atenção",
        detail: "Selecione um cartão para pagar a fatura."
      });
      return;
    }
    this.selectedInvoiceId = invoice.id;
    this.paymentForm = this.createDefaultPaymentForm(invoice.totalAmount);
    this.showPaymentModal = true;
  }

  public startEdit(card: CreditCard): void {
    this.editingCardId = card.id;
    this.showModal = true;
    this.form = {
      bankId: card.bankId,
      name: card.name,
      brand: card.brand || "",
      lastFourDigits: card.lastFourDigits || "",
      creditLimit: card.creditLimit,
      closingDay: card.closingDay,
      dueDay: card.dueDay,
      active: card.active
    };
  }

  public cancelEdit(): void {
    this.showModal = false;
    this.editingCardId = null;
    this.form = this.createDefaultForm(this.form.bankId);
  }

  public cancelExpense(): void {
    this.showExpenseModal = false;
    this.expenseForm = this.createDefaultExpenseForm();
  }

  public cancelPayment(): void {
    this.showPaymentModal = false;
    this.paymentForm = this.createDefaultPaymentForm();
  }

  public saveCard(): void {
    if (this.editingCardId) {
      this.updateCard(this.editingCardId);
      return;
    }

    this.creditCardApiService.create(this.buildPayload()).subscribe({
      next: () => {
        this.messageService.add({
          severity: "success",
          summary: "Sucesso",
          detail: "Cartão de crédito criado com sucesso."
        });
        this.cancelEdit();
        this.loadCards();
      },
      error: (error) => {
        this.messageService.add({
          severity: "error",
          summary: "Erro",
          detail: error?.error?.message || "Falha ao criar cartão de crédito."
        });
      }
    });
  }

  public updateCard(cardId: string): void {
    this.creditCardApiService.update(cardId, this.buildPayload()).subscribe({
      next: () => {
        this.messageService.add({
          severity: "success",
          summary: "Sucesso",
          detail: "Cartão de crédito atualizado com sucesso."
        });
        this.cancelEdit();
        this.loadCards();
      },
      error: (error) => {
        this.messageService.add({
          severity: "error",
          summary: "Erro",
          detail: error?.error?.message || "Falha ao atualizar cartão de crédito."
        });
      }
    });
  }

  public deleteCard(cardId: string): void {
    this.creditCardApiService.delete(cardId).subscribe({
      next: () => {
        this.messageService.add({
          severity: "success",
          summary: "Sucesso",
          detail: "Cartão de crédito removido com sucesso."
        });
        this.loadCards();
      },
      error: (error) => {
        this.messageService.add({
          severity: "error",
          summary: "Erro",
          detail: error?.error?.message || "Falha ao remover cartão de crédito."
        });
      }
    });
  }

  public selectCard(cardId: string): void {
    this.selectedCardId = cardId;
    this.expandedPanels[cardId] = !this.expandedPanels[cardId];
    if (this.expandedPanels[cardId] && !this.invoicesByCardId[cardId]) {
      this.loadPanelData(cardId);
    }
  }

  public selectInvoice(cardId: string, invoiceId: string): void {
    if (!cardId) {
      return;
    }
    this.selectedCardId = cardId;
    this.selectedInvoiceId = invoiceId;
    this.selectedInvoiceByCardId[cardId] = invoiceId;
  }

  public onMonthFilterChange(filter: MonthFilterChange): void {
    this.selectedFilterMonth = filter.month;
    this.selectedFilterYear = filter.year;
    this.syncSelectedInvoicesWithFilter();
  }

  public saveExpense(): void {
    if (!this.selectedCardId) {
      this.messageService.add({
        severity: "warn",
        summary: "Atenção",
        detail: "Selecione um cartão para lançar a compra."
      });
      return;
    }

    this.creditCardApiService.createExpense(this.selectedCardId, this.buildExpensePayload()).subscribe({
      next: () => {
        this.messageService.add({
          severity: "success",
          summary: "Sucesso",
          detail: "Compra registrada com sucesso."
        });
        this.cancelExpense();
        this.loadCards();
      },
      error: (error) => {
        this.messageService.add({
          severity: "error",
          summary: "Erro",
          detail: error?.error?.message || "Falha ao registrar compra no cartão."
        });
      }
    });
  }

  public payInvoice(): void {
    if (!this.selectedCardId || !this.selectedInvoiceId) {
      this.messageService.add({
        severity: "warn",
        summary: "Atenção",
        detail: "Selecione uma fatura para pagamento."
      });
      return;
    }

    this.creditCardApiService.payInvoice(this.selectedCardId, this.selectedInvoiceId, this.buildPaymentPayload()).subscribe({
      next: () => {
        this.messageService.add({
          severity: "success",
          summary: "Sucesso",
          detail: "Fatura paga com sucesso."
        });
        this.cancelPayment();
        this.loadCards();
      },
      error: (error) => {
        this.messageService.add({
          severity: "error",
          summary: "Erro",
          detail: error?.error?.message || "Falha ao pagar fatura."
        });
      }
    });
  }

  public getInvoiceStatusLabel(status: string): string {
    return this.invoiceStatusMap[status] || status;
  }

  public getInvoiceStatusClass(status: string): string {
    return `status-badge status-${(status || "").toLowerCase()}`;
  }

  public getInvoices(cardId: string): CreditCardInvoice[] {
    const invoices = this.invoicesByCardId[cardId] || [];
    if (this.selectedFilterMonth === null || this.selectedFilterYear === null) {
      return invoices;
    }
    return invoices.filter((invoice) => this.isInvoiceInSelectedMonth(invoice));
  }

  public getSelectedInvoiceId(cardId: string): string | null {
    const selectedInvoiceId = this.selectedInvoiceByCardId[cardId] || null;
    const filteredInvoices = this.getInvoices(cardId);
    if (selectedInvoiceId && filteredInvoices.some((invoice) => invoice.id === selectedInvoiceId)) {
      return selectedInvoiceId;
    }
    return filteredInvoices[0]?.id || null;
  }

  public getSelectedInvoiceExpenses(cardId: string): CreditCardExpense[] {
    const selectedInvoiceId = this.getSelectedInvoiceId(cardId);
    if (!selectedInvoiceId) {
      return [];
    }
    const expensesByInvoice = this.expensesByCardId[cardId] || {};
    return expensesByInvoice[selectedInvoiceId] || [];
  }

  public isPanelExpanded(cardId: string): boolean {
    return !!this.expandedPanels[cardId];
  }

  private loadPanelData(cardId: string): void {
    this.loadingPanelByCardId[cardId] = true;
    this.panelErrorByCardId[cardId] = "";
    this.creditCardApiService.getPanelData(cardId).subscribe({
      next: (panelData) => {
        this.applyPanelData(cardId, panelData);
        this.loadingPanelByCardId[cardId] = false;
      },
      error: (error) => {
        this.panelErrorByCardId[cardId] = error?.error?.message || "Falha ao carregar dados do cartão.";
        this.messageService.add({
          severity: "error",
          summary: "Erro",
          detail: error?.error?.message || "Falha ao carregar dados do cartão."
        });
        this.loadingPanelByCardId[cardId] = false;
      }
    });
  }

  private applyPanelData(cardId: string, panelData: CreditCardPanelData): void {
    this.invoicesByCardId[cardId] = panelData.invoices || [];
    this.expensesByCardId[cardId] = panelData.expensesByInvoiceId || {};

    const fallbackInvoiceId = (panelData.invoices && panelData.invoices.length > 0)
      ? panelData.invoices[0].id : null;
    const selectedInvoiceId = panelData.selectedInvoiceId || fallbackInvoiceId;
    this.selectedInvoiceByCardId[cardId] = selectedInvoiceId || null;

    if (this.selectedCardId === cardId) {
      this.selectedInvoiceId = selectedInvoiceId || null;
    }
  }

  private resetPanelState(): void {
    this.invoicesByCardId = {};
    this.expensesByCardId = {};
    this.selectedInvoiceByCardId = {};
    this.expandedPanels = {};
    this.loadingPanelByCardId = {};
    this.panelErrorByCardId = {};
  }

  private syncSelectedInvoicesWithFilter(): void {
    this.cards.forEach((card) => {
      const filteredInvoices = this.getInvoices(card.id);
      this.selectedInvoiceByCardId[card.id] = filteredInvoices[0]?.id || null;
    });

    if (this.selectedCardId) {
      this.selectedInvoiceId = this.getSelectedInvoiceId(this.selectedCardId);
    }
  }

  private isInvoiceInSelectedMonth(invoice: CreditCardInvoice): boolean {
    if (this.selectedFilterMonth === null || this.selectedFilterYear === null) {
      return true;
    }
    return invoice.referenceYear === this.selectedFilterYear && (invoice.referenceMonth - 1) === this.selectedFilterMonth;
  }

  private buildPayload(): CreditCardRequest {
    return {
      bankId: this.form.bankId,
      name: (this.form.name || "").trim(),
      brand: (this.form.brand || "").trim() || undefined,
      lastFourDigits: (this.form.lastFourDigits || "").trim() || undefined,
      creditLimit: this.form.creditLimit,
      closingDay: this.form.closingDay,
      dueDay: this.form.dueDay,
      active: this.form.active
    };
  }

  private createDefaultForm(bankId: string = ""): CreditCardRequest {
    const defaultBankId = bankId || this.banks[0]?.id || "";
    return {
      bankId: defaultBankId,
      name: "",
      brand: "",
      lastFourDigits: "",
      creditLimit: 0,
      closingDay: 1,
      dueDay: 1,
      active: true
    };
  }

  private buildExpensePayload(): CreditCardExpenseRequest {
    return {
      purchaseDate: this.expenseForm.purchaseDate,
      description: (this.expenseForm.description || "").trim() || undefined,
      amount: this.expenseForm.amount,
      installmentCount: this.expenseForm.installmentCount
    };
  }

  private createDefaultExpenseForm(): CreditCardExpenseRequest {
    return {
      purchaseDate: new Date().toISOString().slice(0, 10),
      description: "",
      amount: 0,
      installmentCount: 1
    };
  }

  private buildPaymentPayload(): CreditCardInvoicePaymentRequest {
    return {
      walletId: this.paymentForm.walletId,
      categoryId: this.paymentForm.categoryId,
      paymentDate: this.paymentForm.paymentDate,
      amount: this.paymentForm.amount,
      description: (this.paymentForm.description || "").trim() || undefined
    };
  }

  private createDefaultPaymentForm(amount?: number): CreditCardInvoicePaymentRequest {
    return {
      walletId: this.paymentForm?.walletId || this.wallets[0]?.id || "",
      categoryId: this.paymentForm?.categoryId || this.expenseCategories[0]?.id || "",
      paymentDate: new Date().toISOString().slice(0, 10),
      amount,
      description: ""
    };
  }
}
