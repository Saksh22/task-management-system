/* eslint-disable @angular-eslint/prefer-inject */
import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root',
})
export class RoleGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const requiredRoles = route.data['requiredRoles'] as string[];
    
    if (!requiredRoles || this.authService.hasRole(requiredRoles)) {
      return true;
    }

    this.router.navigate(['/dashboard']);
    return false;
  }
}