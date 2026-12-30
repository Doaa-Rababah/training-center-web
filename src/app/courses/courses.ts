import { Component, inject, OnInit, signal } from '@angular/core';
import { CourseService } from './course';

@Component({
  selector: 'app-courses',
  templateUrl: './courses.html',
  styleUrl: './courses.css'
})
export class Courses implements OnInit {
  private courseService = inject(CourseService);

  courses = signal<any[]>([]);
  errorMessage = signal('');

  ngOnInit() {
    this.loadCourses();
  }

  loadCourses() {
    this.courseService.getAll().subscribe({
      next: data => this.courses.set(data),
      error: () => this.errorMessage.set('Failed to load courses')
    });
  }

  logout() {
    localStorage.removeItem('token');
    window.location.href = '/login';
  }
}