import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class TrainerService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:5276/api/Trainers';

  getAll() {
    return this.http.get<any[]>(this.apiUrl);
  }

  create(trainer: any) {
    return this.http.post(this.apiUrl, trainer, { responseType: 'text' });
  }
}