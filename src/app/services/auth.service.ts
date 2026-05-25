import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

/**
 * Servicio encargado de gestionar la autenticación
 * y las operaciones relacionadas con usuarios.
 */
@Injectable({
  providedIn: 'root',
})
export class AuthService {

  /**
   * Cliente HTTP utilizado para realizar solicitudes al backend.
   */
  private http = inject(HttpClient);

  /**
   * URL base de los endpoints de autenticación.
   */
  private apiUrl = 'https://gpcueb.org/pokemon-pokedes/pokemon/auth';

  /**
   * Registra un nuevo usuario en el sistema.
   *
   * @param datosUsuario Información del usuario a registrar.
   * @returns Observable con la respuesta del servidor.
   */
  registrarUsuario(datosUsuario: any): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/register`,
      datosUsuario,
      { responseType: 'text' }
    );
  }

  /**
   * Inicia sesión utilizando las credenciales proporcionadas.
   *
   * @param credenciales Datos de acceso del usuario.
   * @returns Observable con la respuesta del servidor.
   */
  login(credenciales: any): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/login`,
      credenciales
    );
  }

  /**
   * Guarda los datos de sesión del usuario
   * en el almacenamiento local del navegador.
   *
   * @param token Token de autenticación.
   * @param rol Rol asignado al usuario.
   * @param id Identificador del usuario.
   * @param nombre Nombre del usuario.
   */
  guardarSesion(
    token: string,
    rol: string,
    id: number,
    nombre: string
  ) {
    localStorage.setItem('token', token);
    localStorage.setItem('rol', rol);
    localStorage.setItem('idUsuario', id.toString());
    localStorage.setItem('nombreUsuario', nombre);
  }

  /**
   * Solicita el envío de un código de verificación
   * al correo electrónico del usuario.
   *
   * @param correo Correo electrónico del usuario.
   * @param nombre Nombre del usuario.
   * @returns Observable con la respuesta del servidor.
   */
  solicitarCodigo(
    correo: string,
    nombre: string
  ): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/enviar-codigo?correo=${encodeURIComponent(correo)}&nombre=${encodeURIComponent(nombre)}`,
      null,
      { responseType: 'text' }
    );
  }
}
