import { Component, inject, OnInit, signal } from '@angular/core';
import { NgClass } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Navbar } from '../navbar/navbar';
import { TrainerService } from './trainer';
import { notBlank } from '../validators';

@Component({
  selector: 'app-trainers',
  imports: [Navbar, NgClass, ReactiveFormsModule],
  templateUrl: './trainers.html',
  styleUrl: './trainers.css'
})
export class Trainers implements OnInit {
  private trainerService = inject(TrainerService);
  private fb = inject(FormBuilder);

  trainerForm = this.fb.nonNullable.group({
    fullName: ['', notBlank],
    email: ['', [Validators.required, Validators.email]],
    specialty: ['', notBlank]
  });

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

  isInvalid(name: string) {
    const control = this.trainerForm.get(name);
    return !!control && control.invalid && control.touched;
  }

  addTrainer() {
    if (this.trainerForm.invalid) {
      this.trainerForm.markAllAsTouched();
      return;
    }
    this.trainerService.create(this.trainerForm.getRawValue()).subscribe({
      next: () => {
        this.errorMessage.set('');
        this.trainerForm.reset();
        this.loadTrainers();
      },
      error: () => this.errorMessage.set('Failed to add trainer')
    });
  }
}