import { Component, inject, signal } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../services/auth';
import { HttpErrorResponse } from '@angular/common/http';
import { ApiResponse } from '../../models/api-response';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-login',
  imports: [FormsModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  email!: string;
  password!: string;

  hide = signal(true);
  authService = inject(Auth);
  snackBar = inject(MatSnackBar);
  rouer = inject(Router);

  login() {
    this.authService.login(this.email, this.password).subscribe({
      next: () => {
        this.authService.me().subscribe();
        this.snackBar.open('logged in successfully', 'close',
          {
            duration: 500
          }
        )
      }, error: (error: HttpErrorResponse) => {
        let err = error.error as ApiResponse<string>
        this.snackBar.open(err.error, 'close')
      },
      complete: () => {
        this.rouer.navigate(['/chat'])
      }
    });

  }

  toggelPassword(event: MouseEvent) {
    this.hide.set(!this.hide);
    event.stopPropagation();
  }

}
