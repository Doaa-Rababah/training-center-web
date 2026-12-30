import { Component, inject, OnInit, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-trainers',
  templateUrl: './trainers.html',
  styleUrl: './trainers.css'
})
export class Trainers implements OnInit {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:5276/api/Trainers';

  trainers = signal<any[]>([]);
  errorMessage = signal('');

  ngOnInit() {
    this.loadTrainers();
  }

  loadTrainers() {
    this.http.get<any[]>(this.apiUrl).subscribe({
      next: data => this.trainers.set(data),
      error: () => this.errorMessage.set('Failed to load trainers')
    });
  }

  addTrainer(name: HTMLInputElement, email: HTMLInputElement, specialty: HTMLInputElement) {
    const trainer = { fullName: name.value, email: email.value, specialty: specialty.value };

    if (!trainer.fullName || !trainer.email || !trainer.specialty) {
      this.errorMessage.set('Please fill in all fields');
      return;
    }

    this.http.post(this.apiUrl, trainer).subscribe({
      next: () => {
        this.errorMessage.set('');
        name.value = email.value = specialty.value = '';
        this.loadTrainers();
      },
      error: () => this.errorMessage.set('Failed to add trainer')
    });
  }

  logout() {
    localStorage.removeItem('token');
    window.location.href = '/login';
  }
}