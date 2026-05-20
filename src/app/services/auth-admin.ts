import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthAdminService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/pokemon/auth';

  /**
   * Envía las credenciales al backend mapeando exactamente el DTO de Spring
   */
  login(correo: string, contrasenia: string): Observable<any> {
    const loginRequest = {
      correo: correo,
      contrasenia: contrasenia
    };

    return this.http.post<any>(`${this.apiUrl}/login`, loginRequest).pipe(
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
   * Guarda los datos en el LocalStorage identificando claramente que pertenecen al Administrador
   */
  private guardarSesionAdmin(token: string, rol: string, id: number, nombre: string) {
    localStorage.setItem('admin_token', token);
    localStorage.setItem('admin_rol', rol);
    localStorage.setItem('admin_id', id.toString());
    localStorage.setItem('admin_nombre', nombre);
  }

  /**
   * Verifica si hay un administrador con sesión activa
   */
  estaAutenticadoAdmin(): boolean {
    return !!localStorage.getItem('admin_token');
  }

  /**
   * Cierra la sesión limpiando únicamente los datos del administrador
   */
  cerrarSesionAdmin() {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_rol');
    localStorage.removeItem('admin_id');
    localStorage.removeItem('admin_nombre');
  }
}
