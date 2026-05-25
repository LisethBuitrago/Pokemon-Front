import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { UsuarioService } from '../services/usuario.service';
/**
 * Componente encargado de gestionar la creación de cuentas de usuario.
 * Permite registrar entrenadores, validar información ingresada,
 * enviar códigos de verificación y registrar usuarios en el sistema.
 */
@Component({
  selector: 'app-crearcuenta-usuario',
  standalone: false,
  templateUrl: './crearcuenta-usuario.html',
  styleUrl: './crearcuenta-usuario.css',
})
export class CrearCuentaUsuario implements OnInit {
  private router = inject(Router);
  private authService = inject(AuthService);
  private usuarioService = inject(UsuarioService);
  private cd = inject(ChangeDetectorRef);

  pokeball: string = 'https://art.pixilart.com/60a7c101219ee5f.png';
  correoIcono: string = 'https://static.vecteezy.com/system/resources/previews/072/539/271/non_2x/pixel-art-mail-email-envelope-icon-illustration-free-png.png';
  key: string = 'https://img.magnific.com/vector-premium/elemento-juego-key-pixel-art-clave-pixel-juego_158677-595.jpg';

  nombre: string = '';
  correo: string = '';
  contrasenia: string = '';

  esperandoCodigo: boolean = false;
  codigoCorrectoDelBack: string = '';
  codigoIngresado: string = '';

  modalError = {
    visible: false,
    titulo: '¡ERROR!',
    mensaje: '',
  };

  textos = {
    titulo: 'CREAR CUENTA',
    usuario: 'USUARIO',
    correoLabel: 'CORREO',
    contraseniaLabel: 'CONTRASEÑA',
    registrar: 'REGISTRAR',
    verificar: 'VERIFICAR CÓDIGO',
    ingresaCodigo: 'CÓDIGO DE CORREO',
  };
  /**
   * Inicializa el componente y realiza la traducción
   * de los textos según el idioma seleccionado.
   */
  ngOnInit() {
    const idioma = localStorage.getItem('idiomaTemporal') || 'es';
    if (idioma !== 'es') {
      const cadena = `${this.textos.titulo}|${this.textos.usuario}|${this.textos.correoLabel}|${this.textos.contraseniaLabel}|${this.textos.registrar}|${this.textos.verificar}|${this.textos.ingresaCodigo}`;
      this.usuarioService.traducirTexto(cadena, idioma).subscribe({
        next: (res) => {
          const partes = res.split('|');
          this.textos.titulo = partes[0]?.trim() || this.textos.titulo;
          this.textos.usuario = partes[1]?.trim() || this.textos.usuario;
          this.textos.correoLabel = partes[2]?.trim() || this.textos.correoLabel;
          this.textos.contraseniaLabel = partes[3]?.trim() || this.textos.contraseniaLabel;
          this.textos.registrar = partes[4]?.trim() || this.textos.registrar;
          this.textos.verificar = partes[5]?.trim() || this.textos.verificar;
          this.textos.ingresaCodigo = partes[6]?.trim() || this.textos.ingresaCodigo;
          this.cd.detectChanges();
        },
        error: (err) => console.error('Error al traducir:', err),
      });
    }
  }
  /**
   * Muestra un mensaje de error dentro del modal.
   *
   * @param mensaje Mensaje que será mostrado.
   */
  mostrarError(mensaje: string): void {
    this.modalError.mensaje = mensaje;
    this.modalError.visible = true;
  }
  /**
   * Cierra la ventana modal de error.
   */
  cerrarModal(): void {
    this.modalError.visible = false;
  }
  /**
   * Valida el nombre ingresado por el usuario.
   *
   * @param nombre Nombre a validar.
   * @returns Mensaje de error o null si es válido.
   */
  private validarNombre(nombre: string): string | null {
    if (!nombre || nombre.trim().length === 0) {
      return 'El nombre no puede estar vacío';
    }
    if (nombre.includes('  ')) {
      return 'El nombre no puede contener espacios dobles';
    }
    if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñ ]+$/.test(nombre)) {
      return 'El nombre solo debe contener letras y espacios';
    }
    const palabras = nombre.trim().split(/\s+/);
    if (palabras.length < 1 || palabras.length > 2) {
      return 'El nombre debe tener mínimo una palabra y máximo dos';
    }
    return null;
  }
  /**
   * Valida el correo electrónico ingresado.
   *
   * @param correo Correo a validar.
   * @returns Mensaje de error o null si es válido.
   */
  private validarCorreo(correo: string): string | null {
    if (!correo || correo.trim().length === 0) {
      return 'El correo no puede estar vacío';
    }
    const pattern = /^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,6}$/;
    if (!pattern.test(correo)) {
      return 'El correo ingresado no es válido. Verifica el formato (ejemplo: usuario@dominio.com)';
    }
    return null;
  }
  /**
   * Valida la contraseña ingresada.
   *
   * @param contrasenia Contraseña a validar.
   * @returns Mensaje de error o null si es válida.
   */
  private validarContrasenia(contrasenia: string): string | null {
    if (!contrasenia || contrasenia.length === 0) {
      return 'La contraseña no puede estar vacía';
    }
    if (contrasenia.includes(' ')) {
      return 'La contraseña no debe contener espacios';
    }
    if (contrasenia.length < 8) {
      return 'La contraseña debe tener al menos 8 caracteres';
    }
    if (!/^(?=.*[A-Z])(?=.*[0-9]).+$/.test(contrasenia)) {
      return 'La contraseña debe contener al menos una mayúscula y un número';
    }
    return null;
  }
  /**
   * Procesa las opciones seleccionadas por el usuario.
   *
   * @param opcion Opción seleccionada.
   */
  seleccionarOpcion(opcion: string) {
    const audioBoton = new Audio('botones.mp3');
    audioBoton.play().catch(() => {});

    if (opcion === 'registrar') {

      const errorNombre = this.validarNombre(this.nombre);
      if (errorNombre) {
        this.mostrarError(errorNombre);
        return;
      }

      const errorCorreo = this.validarCorreo(this.correo);
      if (errorCorreo) {
        this.mostrarError(errorCorreo);
        return;
      }

      const errorContrasenia = this.validarContrasenia(this.contrasenia);
      if (errorContrasenia) {
        this.mostrarError(errorContrasenia);
        return;
      }

      this.authService.solicitarCodigo(this.correo, this.nombre).subscribe({
        next: (codigoRecibido) => {
          this.codigoCorrectoDelBack = codigoRecibido;
          this.esperandoCodigo = true;
          this.cd.detectChanges();
          this.mostrarError('¡Te hemos enviado un código a tu correo! Revísalo.');
          this.modalError.titulo = '¡LISTO!';
        },
        error: () => {
          this.mostrarError('Hubo un error al enviar el correo. Revisa que esté bien escrito.');
        },
      });

    } else if (opcion === 'login') {
      this.router.navigate(['/login-usuario']);
    }
  }
  /**
   * Verifica el código ingresado por el usuario
   * y registra la cuenta si es correcto.
   */
  verificarCodigo() {
    const audioBoton = new Audio('botones.mp3');
    audioBoton.play().catch(() => {});

    if (this.codigoIngresado.trim() === this.codigoCorrectoDelBack.trim()) {
      const idiomaSeleccionado = localStorage.getItem('idiomaTemporal') || 'es';
      const payload = {
        nombre: this.nombre,
        correo: this.correo,
        contrasenia: this.contrasenia,
        rol: 'USUARIO',
        idiomaPreferido: idiomaSeleccionado,
        dinero: 3000,
      };

      this.authService.registrarUsuario(payload).subscribe({
        next: () => {
          this.modalError.titulo = '¡LISTO!';
          this.mostrarError('¡Registro exitoso! Cuenta creada en el sistema.');
          setTimeout(() => this.router.navigate(['/login-usuario']), 2000);
        },
        error: (err) => {
          console.error(err);
          if (err.status === 409) {
            this.mostrarError('Ese nombre de entrenador ya está en uso.');
            this.esperandoCodigo = false;
            this.cd.detectChanges();
          } else {
            this.mostrarError('No se pudo completar el registro. Intenta de nuevo.');
          }
        },
      });
    } else {
      this.mostrarError('Código incorrecto. Por favor, verifica el correo.');
    }
  }
}
