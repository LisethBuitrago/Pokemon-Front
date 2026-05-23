import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { UsuarioModel } from '../models/usuario.model';

@Injectable({
  providedIn: 'root',
})
export class UsuarioService {
  private cliente = inject(HttpClient);
  private readonly urlbase: string = 'http://localhost:8080';

  // ─── Helpers ────────────────────────────────────────────────────────────────

  /** Construye headers con el JWT almacenado en localStorage. */
  private authHeaders(): HttpHeaders {
    const token = localStorage.getItem('admin_token') ?? '';
    console.log('TOKEN ENVIADO:', token ? token.substring(0, 50) + '...' : 'VACÍO - no hay admin_token en localStorage');
    return new HttpHeaders({ Authorization: 'Bearer ' + token });
  }

  // ─── Endpoints públicos / usuario normal ────────────────────────────────────

  login(correo: string, contrasenia: string) {
    return this.cliente.post(
      `${this.urlbase}/usuario/login?correo=${encodeURIComponent(correo)}&contrasenia=${encodeURIComponent(contrasenia)}`,
      null,
      { responseType: 'text' },
    );
  }

  traducirTexto(texto: string, idioma: string) {
    return this.cliente.get(
      `${this.urlbase}/usuario/traducir?texto=${encodeURIComponent(texto)}&idioma=${idioma}`,
      { responseType: 'text' },
    );
  }

  actualizarGenero(genero: string) {
    return this.cliente.put(
      `${this.urlbase}/usuario/genero?genero=${genero}`,
      null,
      { headers: this.authHeaders(), responseType: 'text' },
    );
  }

  // ─── Endpoints solo ADMIN (requieren JWT con rol ADMINISTRADOR) ─────────────

  /** Obtiene todos los usuarios. Solo ADMIN. */
  getUsuarios() {
    return this.cliente.get<UsuarioModel[]>(`${this.urlbase}/usuario/mostrartodo`, {
      headers: this.authHeaders(),
      observe: 'response',
    });
  }

  /** Busca usuarios por nombre. Solo ADMIN. */
  buscarPorNombre(nombre: string) {
    return this.cliente.get<UsuarioModel[]>(
      `${this.urlbase}/usuario/buscarpornombre?nombre=${encodeURIComponent(nombre)}`,
      { headers: this.authHeaders(), observe: 'response' },
    );
  }

  /** Busca usuarios por correo. Solo ADMIN. */
  buscarPorCorreo(correo: string) {
    return this.cliente.get<UsuarioModel[]>(
      `${this.urlbase}/usuario/buscarporcorreo?correo=${encodeURIComponent(correo)}`,
      { headers: this.authHeaders(), observe: 'response' },
    );
  }

  /** Busca usuarios por rol. Solo ADMIN. */
  buscarPorRol(rol: string) {
    return this.cliente.get<UsuarioModel[]>(
      `${this.urlbase}/usuario/buscarporrol?rol=${encodeURIComponent(rol)}`,
      { headers: this.authHeaders(), observe: 'response' },
    );
  }

  /**
   * Crea un nuevo usuario (desde el panel admin).
   * Envía el body como JSON — el controller lo recibe con @RequestBody.
   * Solo ADMIN.
   */
  crearUsuario(usuario: Partial<UsuarioModel> & { contrasenia: string }) {
    return this.cliente.post(
      `${this.urlbase}/usuario/crear`,
      usuario,
      { headers: this.authHeaders(), responseType: 'text' },
    );
  }

  /**
   * Actualiza un usuario existente. Solo ADMIN.
   * El id debe venir dentro del objeto usuario.
   */
  actualizarUsuario(usuario: UsuarioModel & { contrasenia?: string }) {
    return this.cliente.put(
      `${this.urlbase}/usuario/actualizar`,
      usuario,
      { headers: this.authHeaders(), responseType: 'text' },
    );
  }

  /** Elimina un usuario por id. Solo ADMIN. */
  eliminarUsuario(id: number) {
    return this.cliente.delete(`${this.urlbase}/usuario/eliminar?id=${id}`, {
      headers: this.authHeaders(),
      responseType: 'text',
    });
  }
}
