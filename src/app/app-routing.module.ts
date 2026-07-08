import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { BanksComponent } from './features/banks/banks.component';
import { CategoriesComponent } from './features/categories/categories.component';
import { CreditCardsComponent } from './features/credit-cards/credit-cards.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { TransactionsComponent } from './features/transactions/transactions.component';
import { WalletSummaryComponent } from './features/wallet-summary/wallet-summary.component';
import { WalletsComponent } from './features/wallets/wallets.component';
import { LoginComponent } from './features/auth/login.component';
import { AuthGuard } from './core/guards/auth.guard';


const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard] },
  { path: 'wallet-summary', component: WalletSummaryComponent, canActivate: [AuthGuard] },
  { path: 'transactions', component: TransactionsComponent, canActivate: [AuthGuard] },
  { path: 'wallets', component: WalletsComponent, canActivate: [AuthGuard] },
  { path: 'credit-cards', component: CreditCardsComponent, canActivate: [AuthGuard] },
  { path: 'banks', component: BanksComponent, canActivate: [AuthGuard] },
  { path: 'categories', component: CategoriesComponent, canActivate: [AuthGuard] },
  { path: '**', redirectTo: 'dashboard' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
