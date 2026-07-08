import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { environment } from "../../../environments/environment";
import { Bank, BankRequest } from "../models/bank.model";

@Injectable({ providedIn: "root" })
export class BankApiService {
  private readonly baseUrl = `${environment.apiBaseUrl}/banks`;

  public constructor(private readonly http: HttpClient) {}

  public list(): Observable<Bank[]> {
    return this.http.get<Bank[]>(this.baseUrl);
  }

  public create(payload: BankRequest): Observable<Bank> {
    return this.http.post<Bank>(this.baseUrl, payload);
  }

  public update(id: string, payload: BankRequest): Observable<Bank> {
    return this.http.put<Bank>(`${this.baseUrl}/${id}`, payload);
  }

  public delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
