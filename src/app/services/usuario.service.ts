import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { UsuarioModel } from '../models/usuario.model';

@Injectable({
  providedIn: 'root',
})
export class UsuarioService {
  private cliente = inject(HttpClient);
  private readonly urlbase: string = 'http://localhost:8080';

  private authHeaders(): HttpHeaders {
    const token = localStorage.getItem('admin_token') ?? '';
    console.log('TOKEN ENVIADO:', token ? token.substring(0, 50) + '...' : 'VACÍO - no hay admin_token en localStorage');
    return new HttpHeaders({ Authorization: 'Bearer ' + token });
  }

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

  getUsuarios() {
    return this.cliente.get<UsuarioModel[]>(`${this.urlbase}/usuario/mostrartodo`, {
      headers: this.authHeaders(),
      observe: 'response',
    });
  }

  getUsuariosAdmin() {
    return this.getUsuarios();
  }

  getUsuarioPorId(id: number) {
    return this.cliente.get<UsuarioModel>(
      `${this.urlbase}/usuario/buscarporid?id=${id}`,
      { headers: this.authHeaders() },
    );
  }

  getUsuariosPublico() {
    return this.cliente.get<UsuarioModel[]>(`${this.urlbase}/usuario/listapublica`, {
      observe: 'response',
    });
  }

  buscarPorNombre(nombre: string) {
    return this.cliente.get<UsuarioModel[]>(
      `${this.urlbase}/usuario/buscarpornombre?nombre=${encodeURIComponent(nombre)}`,
      { headers: this.authHeaders(), observe: 'response' },
    );
  }

  buscarPorCorreo(correo: string) {
    return this.cliente.get<UsuarioModel[]>(
      `${this.urlbase}/usuario/buscarporcorreo?correo=${encodeURIComponent(correo)}`,
      { headers: this.authHeaders(), observe: 'response' },
    );
  }

  buscarPorRol(rol: string) {
    return this.cliente.get<UsuarioModel[]>(
      `${this.urlbase}/usuario/buscarporrol?rol=${encodeURIComponent(rol)}`,
      { headers: this.authHeaders(), observe: 'response' },
    );
  }

  crearUsuario(usuario: Partial<UsuarioModel> & { contrasenia: string }) {
    return this.cliente.post(
      `${this.urlbase}/usuario/crear`,
      usuario,
      { headers: this.authHeaders(), responseType: 'text' },
    );
  }

  adminCrearUsuario(usuario: UsuarioModel) {
    return this.crearUsuario(usuario as Partial<UsuarioModel> & { contrasenia: string });
  }

  actualizarUsuario(usuario: UsuarioModel & { contrasenia?: string }) {
    return this.cliente.put(
      `${this.urlbase}/usuario/actualizar`,
      usuario,
      { headers: this.authHeaders(), responseType: 'text' },
    );
  }

  adminActualizarUsuario(usuario: UsuarioModel) {
    return this.actualizarUsuario(usuario);
  }

  eliminarUsuario(id: number) {
    return this.cliente.delete(`${this.urlbase}/usuario/eliminar?id=${id}`, {
      headers: this.authHeaders(),
      responseType: 'text',
    });
  }
}
