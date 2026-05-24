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
  estaCargando: boolean = false;       // spinner / bloqueo de botones
  cortinaNegra: boolean = false;       // solo se activa en login exitoso

  modalError = {
    visible: false,
    titulo: '¡ERROR!',
    mensaje: '',
    tipo: 'error' as 'error' | 'conexion',
  };

  private router = inject(Router);
  private authAdminService = inject(AuthAdminService);

  pokeballs: string[] = [
    'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png',
    'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/great-ball.png',
    'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/ultra-ball.png',
    'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/master-ball.png',
  ];

  mostrarError(titulo: string, mensaje: string, tipo: 'error' | 'conexion' = 'error'): void {
    this.modalError.titulo = titulo;
    this.modalError.mensaje = mensaje;
    this.modalError.tipo = tipo;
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
      this.mostrarError('¡ALTO AHÍ!', 'Debes completar todos los campos antes de continuar.');
      return;
    }

    const pattern = /^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,6}$/;
    if (!pattern.test(this.correo)) {
      this.mostrarError('¡FORMATO INVÁLIDO!', 'El correo ingresado no es válido.\nVerifica el formato:\nejemplo@dominio.com');
      return;
    }

    this.estaCargando = true;

    this.authAdminService.login(this.correo, this.contrasenia).subscribe({
      next: () => {
        // Login exitoso: activar cortina y navegar
        this.cortinaNegra = true;
        setTimeout(() => {
          this.estaCargando = false;
          this.router.navigate(['/admin-pokemon']);
        }, 800);
      },
      error: (error) => {
        // Error: quitar carga, NO activar cortina, mostrar modal
        this.estaCargando = false;
        this.cortinaNegra = false;

        if (error.status === 401) {
          this.mostrarError(
            '¡ACCESO DENEGADO!',
            'Correo o contraseña incorrectos.\nVerifica tus credenciales e\nintenta de nuevo.',
            'error'
          );
        } else if (error.status === 0) {
          this.mostrarError(
            '¡SIN SEÑAL!',
            'No se pudo conectar con el\nservidor. Revisa tu conexión\no intenta más tarde.',
            'conexion'
          );
        } else {
          this.mostrarError(
            '¡ERROR INESPERADO!',
            `Ocurrió un error al intentar\ningresar. Código: ${error.status}.\nIntenta de nuevo.`,
            'error'
          );
        }

        console.error('Error en el login de administrador:', error);
      }
    });
  }
}
