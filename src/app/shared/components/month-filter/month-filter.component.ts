import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";

export interface MonthFilterChange {
  month: number;
  year: number;
  monthLabel: string;
  startDate: string;
  endDate: string;
}

@Component({
  selector: "app-month-filter",
  templateUrl: "./month-filter.component.html",
  styleUrls: ["./month-filter.component.scss"]
})
export class MonthFilterComponent implements OnInit {
  @Input() public selectedMonth: number = new Date().getMonth();
  @Input() public selectedYear: number = new Date().getFullYear();
  @Input() public minYear: number = 2000;
  @Input() public maxYear: number = 2100;
  @Input() public autoEmit: boolean = true;

  @Output() public filterChange = new EventEmitter<MonthFilterChange>();

  public readonly monthOptions = [
    { value: 0, label: "Janeiro" },
    { value: 1, label: "Fevereiro" },
    { value: 2, label: "Marco" },
    { value: 3, label: "Abril" },
    { value: 4, label: "Maio" },
    { value: 5, label: "Junho" },
    { value: 6, label: "Julho" },
    { value: 7, label: "Agosto" },
    { value: 8, label: "Setembro" },
    { value: 9, label: "Outubro" },
    { value: 10, label: "Novembro" },
    { value: 11, label: "Dezembro" }
  ];

  public ngOnInit(): void {
    if (this.autoEmit) {
      this.emitFilterChange();
    }
  }

  public onMonthChange(): void {
    this.emitFilterChange();
  }

  public onYearChange(): void {
    this.emitFilterChange();
  }

  private emitFilterChange(): void {
    this.selectedYear = 2026;
    const startDate = new Date(this.selectedYear, this.selectedMonth, 1);
    const endDate = new Date(this.selectedYear, this.selectedMonth + 1, 0);
    const monthLabel = this.monthOptions.find((month) => month.value === this.selectedMonth)?.label || "";

    this.filterChange.emit({
      month: this.selectedMonth,
      year: this.selectedYear,
      monthLabel,
      startDate: this.formatDate(startDate),
      endDate: this.formatDate(endDate)
    });
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, "0");
    const day = `${date.getDate()}`.padStart(2, "0");
    return `${year}-${month}-${day}`;
  }
}
