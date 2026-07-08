import { Component, OnInit } from "@angular/core";
import { MessageService } from "primeng/api";
import { Bank, BankRequest } from "../../core/models/bank.model";
import { BankApiService } from "../../core/services/bank-api.service";

@Component({
  selector: "app-banks",
  templateUrl: "./banks.component.html",
  styleUrls: ["./banks.component.scss"]
})
export class BanksComponent implements OnInit {
  public banks: Bank[] = [];
  public loading = false;
  public form: BankRequest = {
    code: "",
    name: "",
    active: true
  };

  public constructor(
    private readonly bankApiService: BankApiService,
    private readonly messageService: MessageService
  ) {}

  public ngOnInit(): void {
    this.loadBanks();
  }

  public loadBanks(): void {
    this.loading = true;
    this.bankApiService.list().subscribe({
      next: (banks) => {
        this.banks = banks;
        this.loading = false;
      },
      error: (error) => {
        this.messageService.add({
          severity: "error",
          summary: "Erro",
          detail: error?.error?.message || "Falha ao carregar bancos."
        });
        this.loading = false;
      }
    });
  }

  public createBank(): void {
    this.bankApiService.create(this.form).subscribe({
      next: () => {
        this.messageService.add({
          severity: "success",
          summary: "Sucesso",
          detail: "Banco criado com sucesso."
        });
        this.form = { code: "", name: "", active: true };
        this.loadBanks();
      },
      error: (error) => {
        this.messageService.add({
          severity: "error",
          summary: "Erro",
          detail: error?.error?.message || "Falha ao criar banco."
        });
      }
    });
  }

  public deleteBank(bankId: string): void {
    this.bankApiService.delete(bankId).subscribe({
      next: () => {
        this.messageService.add({
          severity: "success",
          summary: "Sucesso",
          detail: "Banco excluído com sucesso."
        });
        this.loadBanks();
      },
      error: (error) => {
        this.messageService.add({
          severity: "error",
          summary: "Erro",
          detail: error?.error?.message || "Falha ao excluir banco."
        });
      }
    });
  }
}
