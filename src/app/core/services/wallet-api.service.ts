import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { environment } from "../../../environments/environment";
import { Wallet, WalletRequest } from "../models/wallet.model";

@Injectable({ providedIn: "root" })
export class WalletApiService {
  private readonly baseUrl = `${environment.apiBaseUrl}/wallets`;

  public constructor(private readonly http: HttpClient) {}

  public list(): Observable<Wallet[]> {
    return this.http.get<Wallet[]>(this.baseUrl);
  }

  public create(payload: WalletRequest): Observable<Wallet> {
    return this.http.post<Wallet>(this.baseUrl, payload);
  }

  public update(id: string, payload: WalletRequest): Observable<Wallet> {
    return this.http.put<Wallet>(`${this.baseUrl}/${id}`, payload);
  }

  public delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
