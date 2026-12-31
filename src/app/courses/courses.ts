import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CourseService } from './course';

@Component({
  selector: 'app-courses',
  templateUrl: './courses.html',
  styleUrl: './courses.css'
})
export class Courses implements OnInit {
  private courseService = inject(CourseService);
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:5276/api/Courses';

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
    this.http.get<any[]>('http://localhost:5276/api/Trainers').subscribe({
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

  startEdit(c: any, title: HTMLInputElement, description: HTMLInputElement, price: HTMLInputElement,
            seats: HTMLInputElement, trainer: HTMLSelectElement) {
    this.clearMessages();
    this.editingId.set(c.id);
    title.value = c.title;
    description.value = c.description ?? '';
    price.value = c.price;
    seats.value = c.maxSeats ?? '';
    const match = this.trainers().find(t => t.fullName === c.trainerName);
    trainer.value = match ? String(match.id) : '';
    title.focus();
  }

  cancelEdit(form: HTMLFormElement) {
    this.editingId.set(null);
    form.reset();
  }

  saveCourse(form: HTMLFormElement, title: HTMLInputElement, description: HTMLInputElement,
             price: HTMLInputElement, seats: HTMLInputElement, trainer: HTMLSelectElement) {
    this.clearMessages();

    const course = {
      title: title.value.trim(),
      description: description.value.trim(),
      price: Number(price.value),
      maxSeats: Number(seats.value),
      trainerId: Number(trainer.value)
    };

    if (!course.title || !course.description || !course.trainerId) {
      this.errorMessage.set('Please fill in all fields');
      return;
    }
    if (course.price <= 0 || !Number.isInteger(course.maxSeats) || course.maxSeats < 1) {
      this.errorMessage.set('Enter a valid price and number of seats');
      return;
    }

    const id = this.editingId();
    const request = id
      ? this.http.put(`${this.apiUrl}/${id}`, course, { responseType: 'text' })
      : this.http.post(this.apiUrl, course, { responseType: 'text' });

    request.subscribe({
      next: () => {
        this.cancelEdit(form);
        this.successMessage.set(id ? 'Course updated successfully' : 'Course added successfully');
        this.loadCourses();
      },
      error: err => this.showError(err)
    });
  }

  deleteCourse(c: any) {
    if (!confirm(`Delete "${c.title}"?`)) return;
    this.clearMessages();

    this.http.delete(`${this.apiUrl}/${c.id}`, { responseType: 'text' }).subscribe({
      next: () => {
        this.successMessage.set('Course deleted successfully');
        this.loadCourses();
      },
      error: err => this.showError(err)
    });
  }

  logout() {
    localStorage.removeItem('token');
    window.location.href = '/login';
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