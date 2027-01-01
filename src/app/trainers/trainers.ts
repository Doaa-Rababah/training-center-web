import { Component, inject, OnInit, signal } from '@angular/core';
import { Navbar } from '../navbar/navbar';
import { TrainerService } from './trainer';

@Component({
  selector: 'app-trainers',
  imports: [Navbar],
  templateUrl: './trainers.html',
  styleUrl: './trainers.css'
})
export class Trainers implements OnInit {
  private trainerService = inject(TrainerService);

  trainers = signal<any[]>([]);
  errorMessage = signal('');

  ngOnInit() {
    this.loadTrainers();
  }

  loadTrainers() {
    this.trainerService.getAll().subscribe({
      next: data => this.trainers.set(data),
      error: () => this.errorMessage.set('Failed to load trainers')
    });
  }

  addTrainer(name: HTMLInputElement, email: HTMLInputElement, specialty: HTMLInputElement) {
    const trainer = { fullName: name.value.trim(), email: email.value.trim(), specialty: specialty.value.trim() };

    if (!trainer.fullName || !trainer.email || !trainer.specialty) {
      this.errorMessage.set('Please fill in all fields');
      return;
    }

    this.trainerService.create(trainer).subscribe({
      next: () => {
        this.errorMessage.set('');
        name.value = email.value = specialty.value = '';
        this.loadTrainers();
      },
      error: () => this.errorMessage.set('Failed to add trainer')
    });
  }
}