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

  courses = signal<any[]>([]);
  trainers = signal<any[]>([]);
  search = signal('');
  trainerFilter = signal('');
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

  addCourse(title: HTMLInputElement, description: HTMLInputElement, price: HTMLInputElement,
            seats: HTMLInputElement, trainer: HTMLSelectElement) {
    this.errorMessage.set('');
    this.successMessage.set('');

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

    this.http.post('http://localhost:5276/api/Courses', course).subscribe({
      next: () => {
        title.value = description.value = price.value = seats.value = trainer.value = '';
        this.successMessage.set('Course added successfully');
        this.loadCourses();
      },
      error: err => this.errorMessage.set(
        err.status === 401 ? 'Please log in again' :
        err.status === 403 ? 'Only an admin can add courses' :
        `Failed to add course (${err.status})`)
    });
  }

  logout() {
    localStorage.removeItem('token');
    window.location.href = '/login';
  }
}