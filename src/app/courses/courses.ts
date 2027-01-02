import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { DecimalPipe, NgClass } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CourseService } from './course';
import { TrainerService } from '../trainers/trainer';
import { Navbar } from '../navbar/navbar';
import { notBlank } from '../validators';

@Component({
  selector: 'app-courses',
  imports: [Navbar, NgClass, DecimalPipe, ReactiveFormsModule],
  templateUrl: './courses.html',
  styleUrl: './courses.css'
})
export class Courses implements OnInit {
  private courseService = inject(CourseService);
  private trainerService = inject(TrainerService);
  private fb = inject(FormBuilder);

  courseForm = this.fb.nonNullable.group({
    title: ['', notBlank],
    description: ['', notBlank],
    price: [null as number | null, [Validators.required, Validators.min(0.01)]],
    maxSeats: [null as number | null, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]],
    trainerId: [null as number | null, Validators.required]
  });

  courses = signal<any[]>([]);
  trainers = signal<any[]>([]);
  search = signal('');
  trainerFilter = signal('');
  editingId = signal<number | null>(null);
  errorMessage = signal('');
  successMessage = signal('');

  filteredCourses = computed(() => {
    const text = this.search().trim().toLowerCase();
    const trainer = this.trainerFilter();
    return this.courses().filter(c =>
      c.title.toLowerCase().includes(text) && (!trainer || c.trainerName === trainer));
  });

  ngOnInit() {
    this.loadCourses();
    this.trainerService.getAll().subscribe({
      next: data => this.trainers.set(data),
      error: () => this.errorMessage.set('Failed to load trainers')
    });
  }

  loadCourses() {
    this.courseService.getAll().subscribe({
      next: data => this.courses.set(data),
      error: () => this.errorMessage.set('Failed to load courses')
    });
  }

  isInvalid(name: string) {
    const control = this.courseForm.get(name);
    return !!control && control.invalid && control.touched;
  }

  startEdit(c: any) {
    this.clearMessages();
    this.editingId.set(c.id);
    const trainer = this.trainers().find(t => t.fullName === c.trainerName);
    this.courseForm.setValue({
      title: c.title,
      description: c.description ?? '',
      price: c.price,
      maxSeats: c.maxSeats ?? null,
      trainerId: trainer?.id ?? null
    });
  }

  cancelEdit() {
    this.editingId.set(null);
    this.courseForm.reset();
  }

  saveCourse() {
    this.clearMessages();
    if (this.courseForm.invalid) {
      this.courseForm.markAllAsTouched();
      return;
    }

    const course = this.courseForm.getRawValue();
    const id = this.editingId();
    const request = id
      ? this.courseService.update(id, course)
      : this.courseService.create(course);

    request.subscribe({
      next: () => {
        this.cancelEdit();
        this.successMessage.set(id ? 'Course updated successfully' : 'Course added successfully');
        this.loadCourses();
      },
      error: err => this.showError(err)
    });
  }

  deleteCourse(c: any) {
    if (!confirm(`Delete "${c.title}"?`)) return;
    this.clearMessages();
    this.courseService.delete(c.id).subscribe({
      next: () => {
        this.successMessage.set('Course deleted successfully');
        this.loadCourses();
      },
      error: err => this.showError(err)
    });
  }

  private clearMessages() {
    this.errorMessage.set('');
    this.successMessage.set('');
  }

  private showError(err: any) {
    this.errorMessage.set(
      err.status === 401 ? 'Please log in again' :
      err.status === 403 ? 'Only an admin can do this' :
      `Something went wrong (${err.status})`);
  }
}