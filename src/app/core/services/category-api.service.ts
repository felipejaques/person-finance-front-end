import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { environment } from "../../../environments/environment";
import { Category, CategoryRequest } from "../models/category.model";

@Injectable({ providedIn: "root" })
export class CategoryApiService {
  private readonly baseUrl = `${environment.apiBaseUrl}/categories`;

  public constructor(private readonly http: HttpClient) {}

  public list(): Observable<Category[]> {
    return this.http.get<Category[]>(this.baseUrl);
  }

  public create(payload: CategoryRequest): Observable<Category> {
    return this.http.post<Category>(this.baseUrl, payload);
  }

  public update(id: string, payload: CategoryRequest): Observable<Category> {
    return this.http.put<Category>(`${this.baseUrl}/${id}`, payload);
  }

  public delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
