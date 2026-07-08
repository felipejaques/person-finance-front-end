import { HttpClient, HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { environment } from "../../../environments/environment";
import {
  CreditCard,
  CreditCardExpense,
  CreditCardPanelData,
  CreditCardExpenseRequest,
  CreditCardInvoice,
  CreditCardInvoicePaymentRequest,
  CreditCardRequest
} from "../models/credit-card.model";

@Injectable({ providedIn: "root" })
export class CreditCardApiService {
  private readonly baseUrl = `${environment.apiBaseUrl}/credit-cards`;

  public constructor(private readonly http: HttpClient) {}

  public list(): Observable<CreditCard[]> {
    return this.http.get<CreditCard[]>(this.baseUrl);
  }

  public create(payload: CreditCardRequest): Observable<CreditCard> {
    return this.http.post<CreditCard>(this.baseUrl, payload);
  }

  public update(id: string, payload: CreditCardRequest): Observable<CreditCard> {
    return this.http.put<CreditCard>(`${this.baseUrl}/${id}`, payload);
  }

  public delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  public listInvoices(creditCardId: string): Observable<CreditCardInvoice[]> {
    return this.http.get<CreditCardInvoice[]>(`${this.baseUrl}/${creditCardId}/invoices`);
  }

  public getPanelData(creditCardId: string): Observable<CreditCardPanelData> {
    return this.http.get<CreditCardPanelData>(`${this.baseUrl}/${creditCardId}/panel-data`);
  }

  public createExpense(creditCardId: string, payload: CreditCardExpenseRequest): Observable<CreditCardExpense[]> {
    return this.http.post<CreditCardExpense[]>(`${this.baseUrl}/${creditCardId}/expenses`, payload);
  }

  public listInvoiceExpenses(creditCardId: string, invoiceId: string): Observable<CreditCardExpense[]> {
    return this.http.get<CreditCardExpense[]>(`${this.baseUrl}/${creditCardId}/invoices/${invoiceId}/expenses`);
  }

  public payInvoice(creditCardId: string, invoiceId: string, payload: CreditCardInvoicePaymentRequest): Observable<CreditCardInvoice> {
    return this.http.post<CreditCardInvoice>(`${this.baseUrl}/${creditCardId}/invoices/${invoiceId}/pay`, payload);
  }
}
