import { HttpClient, HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { environment } from "../../../environments/environment";
import { Transaction, TransactionRequest, TransactionType } from "../models/transaction.model";

export interface TransactionFilters {
  startDate?: string;
  endDate?: string;
  walletId?: string;
  categoryId?: string;
  type?: TransactionType;
}

@Injectable({ providedIn: "root" })
export class TransactionApiService {
  private readonly baseUrl = `${environment.apiBaseUrl}/transactions`;

  public constructor(private readonly http: HttpClient) {}

  public list(filters: TransactionFilters = {}): Observable<Transaction[]> {
    let params = new HttpParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        params = params.set(key, value);
      }
    });
    return this.http.get<Transaction[]>(this.baseUrl, { params });
  }

  public create(payload: TransactionRequest): Observable<Transaction> {
    return this.http.post<Transaction>(this.baseUrl, payload);
  }

  public update(id: string, payload: TransactionRequest): Observable<Transaction> {
    return this.http.put<Transaction>(`${this.baseUrl}/${id}`, payload);
  }

  public delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
