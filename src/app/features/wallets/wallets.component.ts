import { Component, OnInit } from "@angular/core";
import { MessageService } from "primeng/api";
import { Bank } from "../../core/models/bank.model";
import { Wallet, WalletRequest } from "../../core/models/wallet.model";
import { BankApiService } from "../../core/services/bank-api.service";
import { WalletApiService } from "../../core/services/wallet-api.service";

@Component({
  selector: "app-wallets",
  templateUrl: "./wallets.component.html",
  styleUrls: ["./wallets.component.scss"]
})
export class WalletsComponent implements OnInit {
  public wallets: Wallet[] = [];
  public banks: Bank[] = [];
  public loading = false;

  public get bankOptions(): Array<{ label: string; value: string }> {
    return this.banks.map(b => ({ label: b.name, value: b.id }));
  }
  public editingWalletId: string | null = null;
  public showModal = false;
  public form: WalletRequest = this.createDefaultForm();

  public constructor(
    private readonly walletApiService: WalletApiService,
    private readonly bankApiService: BankApiService,
    private readonly messageService: MessageService
  ) {}

  public ngOnInit(): void {
    this.loadBanks();
    this.loadWallets();
  }

  public loadBanks(): void {
    this.bankApiService.list().subscribe({
      next: (banks) => {
        this.banks = banks;
        if (this.form.bankIds.length === 0 && this.banks.length > 0) {
          this.form.bankIds = [this.banks[0].id];
        }
      }
    });
  }

  public loadWallets(): void {
    this.loading = true;
    this.walletApiService.list().subscribe({
      next: (wallets) => {
        this.wallets = wallets;
        this.loading = false;
      },
      error: (error) => {
        this.messageService.add({
          severity: "error",
          summary: "Erro",
          detail: error?.error?.message || "Falha ao carregar carteiras."
        });
        this.loading = false;
      }
    });
  }

  public openModal(): void {
    this.showModal = true;
  }

  private buildPayload(): WalletRequest {
    const bankIds = (this.form.bankIds as any[]).map(v =>
      typeof v === 'object' && v !== null ? (v.value || v.id) : v
    ).filter(Boolean);
    return { ...this.form, bankIds };
  }

  public submitWallet(): void {
    const payload = this.buildPayload();

    if (payload.bankIds.length === 0) {
      this.messageService.add({
        severity: "warn",
        summary: "Atenção",
        detail: "Selecione ao menos um banco."
      });
      return;
    }

    if (this.editingWalletId) {
      this.updateWallet(this.editingWalletId, payload);
      return;
    }

    this.walletApiService.create(payload).subscribe({
      next: () => {
        this.messageService.add({
          severity: "success",
          summary: "Sucesso",
          detail: "Carteira criada com sucesso."
        });
        this.showModal = false;
        this.resetForm();
        this.loadWallets();
      },
      error: (error) => {
        this.messageService.add({
          severity: "error",
          summary: "Erro",
          detail: error?.error?.message || "Falha ao criar carteira."
        });
      }
    });
  }

  public startEditWallet(wallet: Wallet): void {
    this.editingWalletId = wallet.id;
    this.showModal = true;
    this.form = {
      bankIds: this.resolveWalletBankIds(wallet),
      name: wallet.name,
      type: wallet.type,
      initialBalance: wallet.initialBalance,
      active: wallet.active
    };
  }

  public cancelEditWallet(): void {
    this.editingWalletId = null;
    this.showModal = false;
    this.resetForm();
  }

  public deleteWallet(walletId: string): void {
    this.walletApiService.delete(walletId).subscribe({
      next: () => {
        this.messageService.add({
          severity: "success",
          summary: "Sucesso",
          detail: "Carteira excluída com sucesso."
        });
        if (this.editingWalletId === walletId) {
          this.cancelEditWallet();
        }
        this.loadWallets();
      },
      error: (error) => {
        this.messageService.add({
          severity: "error",
          summary: "Erro",
          detail: error?.error?.message || "Falha ao excluir carteira."
        });
      }
    });
  }

  private updateWallet(walletId: string, payload?: WalletRequest): void {
    this.walletApiService.update(walletId, payload || this.buildPayload()).subscribe({
      next: () => {
        this.messageService.add({
          severity: "success",
          summary: "Sucesso",
          detail: "Carteira atualizada com sucesso."
        });
        this.showModal = false;
        this.cancelEditWallet();
        this.loadWallets();
      },
      error: (error) => {
        this.messageService.add({
          severity: "error",
          summary: "Erro",
          detail: error?.error?.message || "Falha ao atualizar carteira."
        });
      }
    });
  }

  private resetForm(): void {
    const selectedBankIds = this.form.bankIds;
    this.form = this.createDefaultForm(selectedBankIds);
  }

  private createDefaultForm(bankIds: string[] = []): WalletRequest {
    const normalizedBankIds = bankIds.length > 0
      ? [...bankIds]
      : this.banks.length > 0
        ? [this.banks[0].id]
        : [];

    return {
      bankIds: normalizedBankIds,
      name: "",
      type: "CONTA_CORRENTE",
      initialBalance: 0,
      active: true
    };
  }

  private resolveWalletBankIds(wallet: Wallet): string[] {
    if (wallet.bankIds && wallet.bankIds.length > 0) {
      return [...wallet.bankIds];
    }

    if (wallet.bankId) {
      return [wallet.bankId];
    }

    return [];
  }
}
