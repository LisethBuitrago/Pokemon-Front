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
  correo: string = '';
  contrasenia: string = '';
  estaCargando: boolean = false;

  modalError = {
    visible: false,
    titulo: '¡ERROR!',
    mensaje: '',
  };

  private router = inject(Router);
  private authAdminService = inject(AuthAdminService);

  pokeballs: string[] = [
    'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png',
    'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/great-ball.png',
    'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/ultra-ball.png',
    'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/master-ball.png',
  ];

  mostrarError(mensaje: string): void {
    this.modalError.titulo = '¡ERROR!';
    this.modalError.mensaje = mensaje;
    this.modalError.visible = true;
  }

  cerrarModal(): void {
    this.modalError.visible = false;
  }

  volverInicio() {
    const audioBoton = new Audio('botones.mp3');
    audioBoton.play().catch(() => {});
    this.router.navigate(['/inicio']);
  }

  iniciarSesion() {
    const audioBoton = new Audio('botones.mp3');
    audioBoton.play().catch(() => {});

    if (!this.correo || !this.contrasenia) {
      this.mostrarError('Por favor, rellena todos los campos.');
      return;
    }

    const pattern = /^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,6}$/;
    if (!pattern.test(this.correo)) {
      this.mostrarError('El correo ingresado no es válido. Verifica el formato (ejemplo: usuario@dominio.com)');
      return;
    }

    this.estaCargando = true;

    this.authAdminService.login(this.correo, this.contrasenia).subscribe({
      next: () => {
        setTimeout(() => {
          this.estaCargando = false;
          this.router.navigate(['/admin-pokemon']);
        }, 800);
      },
      error: (error) => {
        this.estaCargando = false;

        if (error.status === 401) {
          this.mostrarError('Correo o contraseña incorrectos.');
        } else if (error.status === 0) {
          this.mostrarError('No se pudo conectar con el servidor de base de datos.');
        } else {
          this.mostrarError('Error inesperado al intentar ingresar.');
        }

        console.error('Error en el login de administrador:', error);
      }
    });
  }
}
