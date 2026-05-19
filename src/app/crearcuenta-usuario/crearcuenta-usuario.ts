import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { UsuarioService } from '../services/usuario.service';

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

  textos = {
    titulo: 'CREAR CUENTA',
    usuario: 'USUARIO',
    correoLabel: 'CORREO',
    contraseniaLabel: 'CONTRASEÑA',
    registrar: 'REGISTRAR',
    verificar: 'VERIFICAR CÓDIGO',
    ingresaCodigo: 'CÓDIGO DE CORREO',
  };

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

  seleccionarOpcion(opcion: string) {
    const audioBoton = new Audio('botones.mp3');
    audioBoton.play().catch((err) => console.log('Esperando interacción para sonar'));

    if (opcion === 'registrar') {
      if (!this.nombre || !this.correo || !this.contrasenia) {
        alert('¡Por favor llena todos los campos de tu tarjeta de entrenador!');
        return;
      }

      this.authService.solicitarCodigo(this.correo, this.nombre).subscribe({
        next: (codigoRecibido) => {
          this.codigoCorrectoDelBack = codigoRecibido;
          this.esperandoCodigo = true;
          this.cd.detectChanges();
          alert('¡Te hemos enviado un código a tu correo! Revísalo.');
        },
        error: (err) => {
          alert('Hubo un error al enviar el correo. Revisa que esté bien escrito.');
        },
      });
    } else if (opcion === 'login') {
      this.router.navigate(['/login-usuario']);
    }
  }

  verificarCodigo() {
    const audioBoton = new Audio('botones.mp3');
    audioBoton.play().catch((err) => console.log('Esperando interacción para sonar'));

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
        next: (response) => {
          alert('¡Registro exitoso! Cuenta creada en el sistema.');
          this.router.navigate(['/login-usuario']);
        },
        error: (err) => {
          console.error(err);
          if (err.status === 409) {
            alert('Error: Ese nombre de entrenador ya está en uso.');
            this.esperandoCodigo = false;
            this.cd.detectChanges();
          } else {
            alert('No se pudo completar el registro. Intenta de nuevo.');
          }
        },
      });
    } else {
      alert('Código incorrecto. Por favor, verifica el correo.');
    }
  }
}
