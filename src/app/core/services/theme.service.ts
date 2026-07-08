import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private darkModeKey = 'darkMode';
  private darkLinkId = 'app-theme-dark';
  private isDark = false;

  constructor() {
    const saved = localStorage.getItem(this.darkModeKey);
    if (saved === 'true') {
      this.enableDark();
    }
  }

  get darkMode(): boolean {
    return this.isDark;
  }

  toggle(): void {
    if (this.isDark) {
      this.disableDark();
    } else {
      this.enableDark();
    }
  }

  private enableDark(): void {
    this.isDark = true;
    document.body.classList.add('dark-mode');
    this.injectDarkTheme();
    localStorage.setItem(this.darkModeKey, 'true');
  }

  private disableDark(): void {
    this.isDark = false;
    document.body.classList.remove('dark-mode');
    this.removeDarkTheme();
    localStorage.setItem(this.darkModeKey, 'false');
  }

  private injectDarkTheme(): void {
    if (!document.getElementById(this.darkLinkId)) {
      const link = document.createElement('link');
      link.id = this.darkLinkId;
      link.rel = 'stylesheet';
      link.href = 'nova-dark.css';
      document.head.appendChild(link);
    }
  }

  private removeDarkTheme(): void {
    const existing = document.getElementById(this.darkLinkId);
    if (existing) {
      existing.remove();
    }
  }
}
