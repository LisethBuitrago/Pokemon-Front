import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthAdminService } from '../services/auth-admin';


@Component({
  selector: 'app-login-administrador',
  standalone: false,
  templateUrl: './login-administrador.html',
  styleUrl: './login-administrador.css',
})
export class LoginAdministrador {
  // Atributos alineados con el LoginRequest del Backend
  correo: string = '';
  contrasenia: string = '';

  errorLogin: boolean = false;
  mensajeError: string = 'Credenciales incorrectas';
  estaCargando: boolean = false;

  private router = inject(Router);
  private authAdminService = inject(AuthAdminService); // Inyección del servicio exclusivo de Admin

  pokeballs: string[] = [
    'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png',
    'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/great-ball.png',
    'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/ultra-ball.png',
    'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/master-ball.png',
  ];

  volverInicio() {
    const audioBoton = new Audio("botones.mp3");
    audioBoton.play().catch(e => {});
    this.router.navigate(['/inicio']);
  }

  iniciarSesion() {
    const audioBoton = new Audio("botones.mp3");
    audioBoton.play().catch(e => {});

    if (!this.correo || !this.contrasenia) {
      this.errorLogin = true;
      this.mensajeError = 'Por favor, rellena todos los campos.';
      return;
    }

    this.errorLogin = false;
    this.estaCargando = true;

    // Se pasan 'correo' y 'contrasenia' como argumentos individuales al nuevo servicio
    this.authAdminService.login(this.correo, this.contrasenia).subscribe({
      next: (respuesta) => {
        // Al responder exitosamente, el tap del servicio guarda los datos en LocalStorage
        setTimeout(() => {
          this.estaCargando = false;
          this.router.navigate(['/admin-pokemon']);
        }, 800);
      },
      error: (error) => {
        this.estaCargando = false;
        this.errorLogin = true;

        // Control de los estados HTTP que arroja tu backend
        if (error.status === 401) {
          this.mensajeError = 'Correo o contraseña incorrectos.';
        } else if (error.status === 0) {
          this.mensajeError = 'No se pudo conectar con el servidor de base de datos.';
        } else {
          this.mensajeError = 'Error inesperado al intentar ingresar.';
        }
        console.error('Error en el login de administrador:', error);
      }
    });
  }
}
