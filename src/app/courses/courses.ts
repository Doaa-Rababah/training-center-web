import { Component, inject, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-courses',
  templateUrl: './courses.html',
  styleUrl: './courses.css'
})
export class Courses implements OnInit {
  private http = inject(HttpClient);

  courses: any[] = [];
  errorMessage = '';

  ngOnInit() {
    this.http.get<any[]>('http://localhost:5276/api/Courses').subscribe({
      next: data => this.courses = data,
      error: () => this.errorMessage = 'Failed to load courses'
    });
  }

  logout() {
    localStorage.removeItem('token');
    window.location.href = '/login';
  }
}