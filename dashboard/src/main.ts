// src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { importProvidersFrom } from '@angular/core';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { provideRouter } from '@angular/router';

import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';

// If you have a class-based interceptor:
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { AuthInterceptor } from './app/core/interceptors/auth.interceptor';

bootstrapApplication(AppComponent, {
  providers: [
    provideRouter(routes),
    provideAnimations(),
    provideHttpClient(withInterceptorsFromDi()),

    // Register DI-based interceptors (optional if you migrate to functional interceptors)
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },

    // Only if you still rely on any leftover NgModule-only providers:
    // importProvidersFrom(BrowserAnimationsModule) // usually NOT needed
  ],
}).catch(err => console.error(err));
