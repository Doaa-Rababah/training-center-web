import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CourseService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:5276/api/Courses';

  getAll(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);

  
  }

  create(course: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, course);
  }
}