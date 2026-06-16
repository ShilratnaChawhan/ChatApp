import { Routes } from '@angular/router';
import { loginGuard } from './guards/login-guard';
import { authGuard } from './guards/auth-guard';

export const routes: Routes = [
    { path: '', redirectTo: '/login', pathMatch: 'full' },
    {
        path: 'register',
        loadComponent: () =>
            import('./components/register/register').then((x => x.Register)),
        //canActivate: [loginGuard]
    },
    {
        path: 'login',
        loadComponent: () =>
            import('./components/login/login').then((x => x.Login)),
        //canActivate: [loginGuard]
    },
    {
        path: 'chat',
        loadComponent: () =>
            import('./components/chat/chat').then((x => x.Chat)),
       // canActivate: [authGuard]
    }, { path: '**', redirectTo: '/chat', pathMatch: 'full' },
];
