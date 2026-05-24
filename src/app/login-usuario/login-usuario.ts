import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { UsuarioService } from '../services/usuario.service';
import { JuegoService } from '../services/juego.service';

@Component({
  selector: 'app-login-usuario',
  standalone: false,
  templateUrl: './login-usuario.html',
  styleUrl: './login-usuario.css',
})
export class LoginUsuario implements OnInit {
  private router = inject(Router);
  private authService = inject(AuthService);
  private usuarioService = inject(UsuarioService);
  private juegoService = inject(JuegoService);

  pokeball: string = 'https://art.pixilart.com/60a7c101219ee5f.png';
  correoIcono: string =
    'https://static.vecteezy.com/system/resources/previews/072/539/271/non_2x/pixel-art-mail-email-envelope-icon-illustration-free-png.png';
  key: string =
    'https://img.magnific.com/vector-premium/elemento-juego-key-pixel-art-clave-pixel-juego_158677-595.jpg';

  correo: string = '';
  contrasenia: string = '';

  textos = {
    titulo: 'INICIAR SESION',
    correo: 'CORREO',
    contrasenia: 'CONTRASEÑA',
    entrar: 'ENTRAR',
    pregunta: '¿No tienes una cuenta?',
    registrate: 'REGISTRATE',
  };

  modalError = {
    visible: false,
    titulo: '¡ERROR!',
    mensaje: '',
  };

  ngOnInit() {
    const idiomaActual = localStorage.getItem('idiomaTemporal') || 'es';

    if (idiomaActual === 'en') {
      const cadenaATraducir = `${this.textos.titulo}|${this.textos.correo}|${this.textos.contrasenia}|${this.textos.entrar}|${this.textos.pregunta}|${this.textos.registrate}`;

      this.usuarioService.traducirTexto(cadenaATraducir, 'en').subscribe({
        next: (resultado) => {
          const partes = resultado.split('|');
          this.textos.titulo = partes[0].trim();
          this.textos.correo = partes[1].trim();
          this.textos.contrasenia = partes[2].trim();
          this.textos.entrar = partes[3].trim();
          this.textos.pregunta = partes[4].trim();
          this.textos.registrate = partes[5].trim();
        },
        error: (err) => console.error('Error al conectar con tu API de traducción:', err),
      });
    }
  }

  private mostrarError(mensaje: string): void {
    this.modalError.mensaje = mensaje;
    this.modalError.visible = true;
  }

  cerrarModal(): void {
    this.modalError.visible = false;
  }

  private verificarCorreoElectronico(correo: string): void {
    const pattern = /^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,6}$/;
    if (!pattern.test(correo)) {
      throw new Error(
        'El correo ingresado no es válido. Verifica el formato (ejemplo: usuario@dominio.com)'
      );
    }
  }

  private validarCredenciales(): boolean {
    if (!this.correo || !this.contrasenia) {
      this.mostrarError('¡Ingresa tu correo y contraseña de entrenador!');
      return false;
    }

    try {
      this.verificarCorreoElectronico(this.correo);
    } catch (e: any) {
      this.mostrarError(e.message);
      return false;
    }

    return true;
  }

  seleccionarOpcion(opcion: string) {
    const audioBoton = new Audio('botones.mp3');
    audioBoton.play().catch(() => {});

    if (opcion === 'entrar') {

      if (!this.correo || !this.contrasenia) {
        this.mostrarError('¡Ingresa tu correo y contraseña de entrenador!');
        return;
      }

      const pattern = /^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,6}$/;
      if (!pattern.test(this.correo)) {
        this.mostrarError('El correo ingresado no es válido. Verifica el formato (ejemplo: usuario@dominio.com)');
        return;
      }

      const credenciales = { correo: this.correo, contrasenia: this.contrasenia };

      this.authService.login(credenciales).subscribe({
        next: (response: any) => {
          this.authService.guardarSesion(
            response.token,
            response.role,
            response.id,
            response.nombre,
          );

          if (response.genero) {
            localStorage.setItem('generoUsuario', response.genero);
            this.juegoService.generoSeleccionado = response.genero;

            this.router.navigate(['/mapa-principal']);

          } else {

            this.router.navigate(['/profesor-oak-presentacion']);

          }
        },

        error: (err) => {
          console.error(err);
          this.mostrarError('Correo o contraseña incorrectos. ¡Intenta de nuevo!');
        },
      });
    }else if (opcion === 'registrar') {
      this.router.navigate(['/crearcuenta-usuario']);
    }
  }
}
