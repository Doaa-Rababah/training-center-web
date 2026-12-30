import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Auth } from '../auth';

@Component({
  selector: 'app-login',
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  private auth = inject(Auth);
  private router = inject(Router);

  errorMessage = signal('');

  onLogin() {
    const email = (document.getElementById('email') as HTMLInputElement).value.trim();
    const password = (document.getElementById('password') as HTMLInputElement).value;

    if (!email || !password) {
      this.errorMessage.set('Please enter your email and password');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      this.errorMessage.set('Please enter a valid email');
      return;
    }

    this.errorMessage.set('');
    this.auth.login(email, password).subscribe({
      next: () => this.router.navigate(['/courses']),
      error: err => this.errorMessage.set(
        err.status === 0 ? 'Cannot reach the server' : 'Invalid email or password'
      )
    });
  }
}