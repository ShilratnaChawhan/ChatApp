import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from '../services/auth';

export const authGuard: CanActivateFn = (route, state) => {
  if(inject(Auth).isLoggedIn()){
  return true;
  }
  inject(Router).navigate(["/login"]);
  return false;
};
