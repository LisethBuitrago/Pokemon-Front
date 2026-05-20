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

  seleccionarOpcion(opcion: string) {
    const audioBoton = new Audio('botones.mp3');
    audioBoton.play().catch((err) => console.log('Esperando interacción para sonar'));

    if (opcion === 'entrar') {
      if (!this.correo || !this.contrasenia) {
        alert('¡Ingresa tu correo y contraseña de entrenador!');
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

            this.juegoService.generoSeleccionado = response.genero;
            this.router.navigate(['/mapa-principal']);
          } else {
            this.router.navigate(['/profesor-oak-presentacion']);
          }
        },
        error: (err) => {
          console.error(err);
          alert('Error: Correo o contraseña incorrectos.');
        },
      });
    }else if (opcion === 'registrar') {
      this.router.navigate(['/crearcuenta-usuario']);
    }
  }
}
