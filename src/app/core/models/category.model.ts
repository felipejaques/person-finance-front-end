export type CategoryType = "RECEITA" | "DESPESA";

export interface Category {
  id: string;
  userId: string;
  name: string;
  type: CategoryType;
  color?: string;
  icon?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryRequest {
  name: string;
  type: CategoryType;
  color?: string;
  icon?: string;
  active?: boolean;
}
