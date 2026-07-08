import { HttpClient, HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { environment } from "../../../environments/environment";
import { DashboardSummary } from "../models/dashboard.model";

@Injectable({ providedIn: "root" })
export class DashboardApiService {
  private readonly baseUrl = `${environment.apiBaseUrl}/dashboard`;

  public constructor(private readonly http: HttpClient) {}

  public summary(startDate: string, endDate: string): Observable<DashboardSummary> {
    const params = new HttpParams().set("startDate", startDate).set("endDate", endDate);
    return this.http.get<DashboardSummary>(`${this.baseUrl}/summary`, { params });
  }
}
