import { Component, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { ThemeService } from './core/services/theme.service';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'Finanças Pessoais';
  isMenuOpen = false;
  isUserMenuOpen = false;

  constructor(
    public themeService: ThemeService,
    public authService: AuthService,
    private router: Router
  ) {}

  menuItems: MenuItem[] = [
    { label: 'Resumo', icon: 'pi pi-chart-line', routerLink: '/wallet-summary' },
    { label: 'Dashboard', icon: 'pi pi-chart-bar', routerLink: '/dashboard' },
    { label: 'Transações', icon: 'pi pi-sort-alt', routerLink: '/transactions' },
    { label: 'Cartões', icon: 'pi pi-box', routerLink: '/credit-cards' },
    { label: 'Carteiras', icon: 'pi pi-briefcase', routerLink: '/wallets' },
    { label: 'Bancos', icon: 'pi pi-home', routerLink: '/banks' },
    { label: 'Categorias', icon: 'pi pi-tags', routerLink: '/categories' }
  ];

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  closeMenu(): void {
    this.isMenuOpen = false;
  }

  toggleUserMenu(): void {
    this.isUserMenuOpen = !this.isUserMenuOpen;
  }

  closeUserMenu(): void {
    this.isUserMenuOpen = false;
  }

  signOut(): void {
    this.authService.signOut();
    this.router.navigate(['/login']);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.user-menu')) {
      this.isUserMenuOpen = false;
    }
  }
}
