import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

/**
 * Servicio encargado de la autenticación
 * y gestión de sesión de administradores.
 *
 * Funcionalidades:
 * - Iniciar sesión.
 * - Guardar datos de sesión.
 * - Verificar autenticación.
 * - Cerrar sesión.
 *
 * Utiliza JWT para controlar acceso
 * a recursos protegidos.
 */
@Injectable({
  providedIn: 'root',
})
export class AuthAdminService {

  /**
   * Cliente HTTP utilizado para realizar
   * peticiones al backend.
   */
  private http = inject(HttpClient);

  /**
   * URL base del módulo de autenticación.
   */
  private apiUrl = 'https://gpcueb.org/pokemon-pokedes/pokemon/auth';

  /**
   * Realiza el proceso de autenticación
   * de un administrador.
   *
   * Envía credenciales al backend y,
   * si son válidas, almacena la sesión.
   *
   * @param correo Correo del administrador.
   * @param contrasenia Contraseña del administrador.
   * @returns Observable con respuesta del servidor.
   */
  login(
    correo: string,
    contrasenia: string
  ): Observable<any> {

    const loginRequest = {
      correo: correo,
      contrasenia: contrasenia
    };

    return this.http.post<any>(
      `${this.apiUrl}/login`,
      loginRequest
    ).pipe(

      /**
       * Guarda automáticamente la sesión
       * cuando se recibe un token válido.
       */
      tap((respuesta) => {

        if (respuesta && respuesta.token) {

          this.guardarSesionAdmin(
            respuesta.token,
            respuesta.rol || 'ADMIN',
            respuesta.id,
            respuesta.nombre || 'Administrador'
          );

        }
      })
    );
  }

  /**
   * Guarda información de sesión
   * del administrador en localStorage.
   *
   * Datos almacenados:
   * - Token JWT
   * - Rol
   * - ID
   * - Nombre
   *
   * @param token Token de autenticación.
   * @param rol Rol asignado.
   * @param id ID administrador.
   * @param nombre Nombre administrador.
   */
  private guardarSesionAdmin(
    token: string,
    rol: string,
    id: number,
    nombre: string
  ) {

    localStorage.setItem(
      'admin_token',
      token
    );

    localStorage.setItem(
      'admin_rol',
      rol
    );

    localStorage.setItem(
      'admin_id',
      id.toString()
    );

    localStorage.setItem(
      'admin_nombre',
      nombre
    );
  }

  /**
   * Verifica si existe una sesión
   * activa de administrador.
   *
   * @returns true si existe token,
   * false en caso contrario.
   */
  estaAutenticadoAdmin(): boolean {

    return !!localStorage.getItem(
      'admin_token'
    );

  }

  /**
   * Elimina toda la información
   * almacenada de la sesión actual.
   *
   * Borra:
   * - Token
   * - Rol
   * - ID
   * - Nombre
   */
  cerrarSesionAdmin() {

    localStorage.removeItem(
      'admin_token'
    );

    localStorage.removeItem(
      'admin_rol'
    );

    localStorage.removeItem(
      'admin_id'
    );

    localStorage.removeItem(
      'admin_nombre'
    );
  }
}
