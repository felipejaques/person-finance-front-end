import { Component } from "@angular/core";
import { MessageService } from "primeng/api";
import { forkJoin } from "rxjs";
import { DashboardSummary } from "../../core/models/dashboard.model";
import { DashboardApiService } from "../../core/services/dashboard-api.service";
import { Transaction } from "../../core/models/transaction.model";
import { Wallet } from "../../core/models/wallet.model";
import { TransactionApiService } from "../../core/services/transaction-api.service";
import { WalletApiService } from "../../core/services/wallet-api.service";
import { MonthFilterChange } from "../../shared/components/month-filter/month-filter.component";

interface WalletValueItem {
  walletName: string;
  currentValue: number;
}

@Component({
  selector: "app-dashboard",
  templateUrl: "./dashboard.component.html",
  styleUrls: ["./dashboard.component.scss"]
})
export class DashboardComponent {
  public startDate = "";
  public endDate = "";
  public loading = false;
  public walletValuesChartData = {
    labels: [] as string[],
    datasets: [
      {
        label: "Valor da Carteira",
        backgroundColor: "#1976d2",
        borderColor: "#1565c0",
        borderWidth: 1,
        data: [] as number[]
      }
    ]
  };
  public walletValuesChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    legend: {
      display: false
    },
    scales: {
      yAxes: [
        {
          ticks: {
            beginAtZero: true
          }
        }
      ]
    }
  };
  public summary: DashboardSummary = {
    startDate: "",
    endDate: "",
    totalIncome: 0,
    totalExpense: 0,
    balance: 0
  };

  public constructor(
    private readonly dashboardApiService: DashboardApiService,
    private readonly walletApiService: WalletApiService,
    private readonly transactionApiService: TransactionApiService,
    private readonly messageService: MessageService
  ) {}

  public onMonthFilterChange(filter: MonthFilterChange): void {
    this.startDate = filter.startDate;
    this.endDate = filter.endDate;
    this.loadSummary();
  }

  public loadSummary(): void {
    this.loading = true;
    forkJoin({
      summary: this.dashboardApiService.summary(this.startDate, this.endDate),
      wallets: this.walletApiService.list(),
      transactions: this.transactionApiService.list({
        startDate: this.startDate,
        endDate: this.endDate
      })
    }).subscribe({
      next: ({ summary, wallets, transactions }) => {
        this.summary = summary;
        this.updateWalletValuesChart(wallets, transactions);
        this.loading = false;
      },
      error: (error) => {
        this.messageService.add({
          severity: "error",
          summary: "Erro",
          detail: error?.error?.message || "Falha ao carregar dashboard."
        });
        this.loading = false;
      }
    });
  }

  private updateWalletValuesChart(wallets: Wallet[], transactions: Transaction[]): void {
    const walletValues = this.buildWalletValues(wallets, transactions);
    this.walletValuesChartData = {
      ...this.walletValuesChartData,
      labels: walletValues.map((item) => item.walletName),
      datasets: [
        {
          ...this.walletValuesChartData.datasets[0],
          data: walletValues.map((item) => item.currentValue)
        }
      ]
    };
  }

  private buildWalletValues(wallets: Wallet[], transactions: Transaction[]): WalletValueItem[] {
    return wallets
      .map((wallet) => {
        const walletTransactions = transactions.filter((transaction) => transaction.walletId === wallet.id);
        const totalIncome = walletTransactions
          .filter((transaction) => transaction.type === "ENTRADA")
          .reduce((accumulator, transaction) => accumulator + transaction.value, 0);
        const totalExpense = walletTransactions
          .filter((transaction) => transaction.type === "SAIDA")
          .reduce((accumulator, transaction) => accumulator + transaction.value, 0);

        return {
          walletName: wallet.name,
          currentValue: wallet.initialBalance + totalIncome - totalExpense
        };
      })
      .sort((firstItem, secondItem) => secondItem.currentValue - firstItem.currentValue);
  }
}
