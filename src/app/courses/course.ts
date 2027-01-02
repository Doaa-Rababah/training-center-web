import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class CourseService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:5276/api/Courses';

  getAll() {
    return this.http.get<any[]>(this.apiUrl);
  }

  create(course: any) {
    return this.http.post(this.apiUrl, course, { responseType: 'text' });
  }

  update(id: number, course: any) {
    return this.http.put(`${this.apiUrl}/${id}`, course, { responseType: 'text' });
  }

  delete(id: number) {
    return this.http.delete(`${this.apiUrl}/${id}`, { responseType: 'text' });
  }
}