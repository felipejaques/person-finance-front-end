import { Component, AfterViewInit, ElementRef, ViewChild, NgZone } from '@angular/core';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { AuthService } from '../../core/services/auth.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements AfterViewInit {
  @ViewChild('googleBtn') googleBtnRef!: ElementRef;

  public loading = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private ngZone: NgZone,
    private messageService: MessageService
  ) {}

  ngAfterViewInit(): void {
    this.initializeGoogle();
  }

  private initializeGoogle(): void {
    const googleLib = (window as any).google;
    if (!googleLib) {
      setTimeout(() => this.initializeGoogle(), 300);
      return;
    }

    googleLib.accounts.id.initialize({
      client_id: environment.googleClientId,
      callback: (response: { credential: string }) => {
        this.ngZone.run(() => this.handleCredential(response.credential));
      }
    });

    if (this.googleBtnRef) {
      googleLib.accounts.id.renderButton(this.googleBtnRef.nativeElement, {
        theme: 'outline',
        size: 'large',
        text: 'signin_with',
        shape: 'rectangular',
        width: 300
      });
    }
  }

  private handleCredential(idToken: string): void {
    this.loading = true;
    this.authService.loginWithGoogle(idToken).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: err?.error?.message || 'Falha ao autenticar com Google. Tente novamente.'
        });
      }
    });
  }
}
