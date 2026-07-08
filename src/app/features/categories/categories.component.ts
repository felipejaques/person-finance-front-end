import { Component, OnInit } from "@angular/core";
import { MessageService } from "primeng/api";
import { Category, CategoryRequest, CategoryType } from "../../core/models/category.model";
import { CategoryApiService } from "../../core/services/category-api.service";

@Component({
  selector: "app-categories",
  templateUrl: "./categories.component.html",
  styleUrls: ["./categories.component.scss"]
})
export class CategoriesComponent implements OnInit {
  public categories: Category[] = [];
  public loading = false;
  public readonly categoryTypes: CategoryType[] = ["RECEITA", "DESPESA"];
  public form: CategoryRequest = {
    name: "",
    type: "DESPESA",
    color: "",
    icon: "",
    active: true
  };

  public constructor(
    private readonly categoryApiService: CategoryApiService,
    private readonly messageService: MessageService
  ) {}

  public ngOnInit(): void {
    this.loadCategories();
  }

  public loadCategories(): void {
    this.loading = true;
    this.categoryApiService.list().subscribe({
      next: (categories) => {
        this.categories = categories;
        this.loading = false;
      },
      error: (error) => {
        this.messageService.add({
          severity: "error",
          summary: "Erro",
          detail: error?.error?.message || "Falha ao carregar categorias."
        });
        this.loading = false;
      }
    });
  }

  public createCategory(): void {
    this.categoryApiService.create(this.form).subscribe({
      next: () => {
        this.messageService.add({
          severity: "success",
          summary: "Sucesso",
          detail: "Categoria criada com sucesso."
        });
        this.form = {
          name: "",
          type: "DESPESA",
          color: "",
          icon: "",
          active: true
        };
        this.loadCategories();
      },
      error: (error) => {
        this.messageService.add({
          severity: "error",
          summary: "Erro",
          detail: error?.error?.message || "Falha ao criar categoria."
        });
      }
    });
  }

  public deleteCategory(categoryId: string): void {
    this.categoryApiService.delete(categoryId).subscribe({
      next: () => {
        this.messageService.add({
          severity: "success",
          summary: "Sucesso",
          detail: "Categoria excluída com sucesso."
        });
        this.loadCategories();
      },
      error: (error) => {
        this.messageService.add({
          severity: "error",
          summary: "Erro",
          detail: error?.error?.message || "Falha ao excluir categoria."
        });
      }
    });
  }
}
