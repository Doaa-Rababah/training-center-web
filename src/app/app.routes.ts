import { Routes } from '@angular/router';
import { Login } from './login/login';
import { Courses } from './courses/courses';
import { authGuard } from './auth-guard';

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'courses', component: Courses, canActivate: [authGuard] },
  { path: '', redirectTo: 'login', pathMatch: 'full' }
];