
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor() {}

  login(email: string, password: string): boolean {

    if (
      email === 'rashmi28@gmail.com' &&
      password === 'rashmi28'
    ) {
      localStorage.setItem('isLoggedIn', 'true');
      return true;
    }

    return false;
  }

  logout(): void {
    localStorage.removeItem('isLoggedIn');
  }

  isLoggedIn(): boolean {
    return localStorage.getItem('isLoggedIn') === 'true';
  }

}
