import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { UsuarioService } from '../services/usuario.service';
import { JuegoService } from '../services/juego.service';

/**
 * Componente encargado de gestionar el inicio de sesión
 * de los usuarios dentro de la aplicación.
 * Permite validar credenciales, traducir textos
 * y redirigir al usuario según su estado.
 */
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
    tipo: 'error' as 'error' | 'conexion',
  };

  /**
   * Inicializa el componente y traduce
   * los textos según el idioma seleccionado.
   */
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

  /**
   * Muestra un mensaje de error dentro
   * del modal correspondiente.
   *
   * @param titulo Título del mensaje.
   * @param mensaje Contenido del mensaje.
   * @param tipo Tipo de error mostrado.
   */
  private mostrarError(
    titulo: string,
    mensaje: string,
    tipo: 'error' | 'conexion' = 'error'
  ): void {
    this.modalError.titulo = titulo;
    this.modalError.mensaje = mensaje;
    this.modalError.tipo = tipo;
    this.modalError.visible = true;
  }

  /**
   * Cierra el modal de error.
   */
  cerrarModal(): void {
    this.modalError.visible = false;
  }

  /**
   * Verifica si el correo ingresado
   * cumple con el formato esperado.
   *
   * @param correo Correo a validar.
   */
  private verificarCorreoElectronico(correo: string): void {
    const pattern = /^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,6}$/;

    if (!pattern.test(correo)) {
      throw new Error(
        'El correo ingresado no es válido. Verifica el formato (ejemplo: usuario@dominio.com)'
      );
    }
  }

  /**
   * Procesa la opción seleccionada
   * por el usuario.
   *
   * @param opcion Opción seleccionada.
   */
  seleccionarOpcion(opcion: string) {
    const audioBoton = new Audio('botones.mp3');
    audioBoton.play().catch(() => {});

    if (opcion === 'entrar') {

      if (!this.correo || !this.contrasenia) {
        this.mostrarError(
          '¡ALTO AHÍ!',
          '¡Ingresa tu correo y\ncontraseña de entrenador!'
        );
        return;
      }

      try {
        this.verificarCorreoElectronico(this.correo);
      } catch (e: any) {
        this.mostrarError(
          '¡FORMATO INVÁLIDO!',
          'El correo ingresado no es válido.\nVerifica el formato:\nejemplo@dominio.com'
        );
        return;
      }

      const credenciales = {
        correo: this.correo,
        contrasenia: this.contrasenia
      };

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

          if (err.status === 401 || err.status === 403) {
            this.mostrarError(
              '¡ACCESO DENEGADO!',
              'Correo o contraseña incorrectos.\n¡Intenta de nuevo, entrenador!',
              'error'
            );
          } else if (err.status === 0) {
            this.mostrarError(
              '¡SIN SEÑAL!',
              'No se pudo conectar con el\nservidor. Revisa tu conexión\no intenta más tarde.',
              'conexion'
            );
          } else {
            this.mostrarError(
              '¡ERROR INESPERADO!',
              `Ocurrió un error al intentar\ningresar. Código: ${err.status}.\nIntenta de nuevo.`,
              'error'
            );
          }
        },
      });

    } else if (opcion === 'registrar') {
      this.router.navigate(['/crearcuenta-usuario']);
    }
  }
}
