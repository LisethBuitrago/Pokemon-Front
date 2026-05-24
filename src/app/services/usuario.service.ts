import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { UsuarioModel } from '../models/usuario.model';

/**
 * Servicio encargado de gestionar las operaciones
 * relacionadas con usuarios, autenticación y administración.
 */
@Injectable({
  providedIn: 'root',
})
export class UsuarioService {

  /**
   * Cliente HTTP utilizado para realizar solicitudes al backend.
   */
  private cliente = inject(HttpClient);

  /**
   * URL base de los endpoints del sistema.
   */
  private readonly urlbase: string = 'https://gpcueb.org/pokemon-pokedes';

  /**
   * Genera las cabeceras de autenticación necesarias
   * para peticiones protegidas mediante token de administrador.
   *
   * @returns Cabeceras HTTP con el token de autorización.
   */
  private authHeaders(): HttpHeaders {
    const token = localStorage.getItem('admin_token') ?? '';

    console.log(
      'TOKEN ENVIADO:',
      token
        ? token.substring(0, 50) + '...'
        : 'VACÍO - no hay admin_token en localStorage'
    );

    return new HttpHeaders({
      Authorization: 'Bearer ' + token
    });
  }

  /**
   * Inicia sesión con las credenciales del usuario.
   *
   * @param correo Correo electrónico del usuario.
   * @param contrasenia Contraseña del usuario.
   * @returns Respuesta con el resultado de autenticación.
   */
  login(correo: string, contrasenia: string) {
    return this.cliente.post(
      `${this.urlbase}/usuario/login?correo=${encodeURIComponent(correo)}&contrasenia=${encodeURIComponent(contrasenia)}`,
      null,
      { responseType: 'text' }
    );
  }

  /**
   * Traduce un texto al idioma especificado.
   *
   * @param texto Texto a traducir.
   * @param idioma Idioma destino.
   * @returns Texto traducido.
   */
  traducirTexto(texto: string, idioma: string) {
    return this.cliente.get(
      `${this.urlbase}/usuario/traducir?texto=${encodeURIComponent(texto)}&idioma=${idioma}`,
      { responseType: 'text' }
    );
  }

  /**
   * Genera las cabeceras con el token del jugador normal.
   */
  private playerHeaders(): HttpHeaders {
    const token = localStorage.getItem('token') ?? '';
    return new HttpHeaders({
      Authorization: 'Bearer ' + token
    });
  }

  /**
   * Actualiza el género seleccionado del usuario.
   */
  actualizarGenero(genero: string) {
    return this.cliente.put(
      `${this.urlbase}/usuario/genero?genero=${genero}`,
      null,
      {
        headers: this.playerHeaders(),
        responseType: 'text'
      }
    );
  }

  /**
   * Obtiene la lista completa de usuarios.
   *
   * @returns Respuesta HTTP con la lista de usuarios.
   */
  getUsuarios() {
    return this.cliente.get<UsuarioModel[]>(
      `${this.urlbase}/usuario/mostrartodo`,
      {
        headers: this.authHeaders(),
        observe: 'response',
      }
    );
  }

  /**
   * Obtiene la lista de usuarios para administración.
   *
   * @returns Lista de usuarios.
   */
  getUsuariosAdmin() {
    return this.getUsuarios();
  }

  /**
   * Obtiene un usuario mediante su identificador.
   *
   * @param id Identificador del usuario.
   * @returns Información del usuario encontrado.
   */
  getUsuarioPorId(id: number) {
    return this.cliente.get<UsuarioModel>(
      `${this.urlbase}/usuario/buscarporid?id=${id}`,
      {
        headers: this.authHeaders(),
      }
    );
  }

  /**
   * Obtiene una lista pública de usuarios.
   *
   * @returns Lista pública de usuarios.
   */
  getUsuariosPublico() {
    return this.cliente.get<UsuarioModel[]>(
      `${this.urlbase}/usuario/listapublica`,
      {
        observe: 'response',
      }
    );
  }

  /**
   * Busca usuarios por nombre.
   *
   * @param nombre Nombre del usuario.
   * @returns Lista de usuarios encontrados.
   */
  buscarPorNombre(nombre: string) {
    return this.cliente.get<UsuarioModel[]>(
      `${this.urlbase}/usuario/buscarpornombre?nombre=${encodeURIComponent(nombre)}`,
      {
        headers: this.authHeaders(),
        observe: 'response',
      }
    );
  }

  /**
   * Busca usuarios por correo electrónico.
   *
   * @param correo Correo electrónico.
   * @returns Lista de usuarios encontrados.
   */
  buscarPorCorreo(correo: string) {
    return this.cliente.get<UsuarioModel[]>(
      `${this.urlbase}/usuario/buscarporcorreo?correo=${encodeURIComponent(correo)}`,
      {
        headers: this.authHeaders(),
        observe: 'response',
      }
    );
  }

  /**
   * Busca usuarios según su rol.
   *
   * @param rol Rol del usuario.
   * @returns Lista de usuarios encontrados.
   */
  buscarPorRol(rol: string) {
    return this.cliente.get<UsuarioModel[]>(
      `${this.urlbase}/usuario/buscarporrol?rol=${encodeURIComponent(rol)}`,
      {
        headers: this.authHeaders(),
        observe: 'response',
      }
    );
  }

  /**
   * Crea un nuevo usuario.
   *
   * @param usuario Información del usuario a registrar.
   * @returns Resultado de la creación.
   */
  crearUsuario(
    usuario: Partial<UsuarioModel> & { contrasenia: string }
  ) {
    return this.cliente.post(
      `${this.urlbase}/usuario/crear`,
      usuario,
      {
        headers: this.authHeaders(),
        responseType: 'text',
      }
    );
  }

  /**
   * Crea un usuario desde el módulo administrativo.
   *
   * @param usuario Información del usuario.
   * @returns Resultado de la creación.
   */
  adminCrearUsuario(usuario: UsuarioModel) {
    return this.crearUsuario(
      usuario as Partial<UsuarioModel> & {
        contrasenia: string;
      }
    );
  }

  /**
   * Actualiza la información de un usuario.
   *
   * @param usuario Información actualizada del usuario.
   * @returns Resultado de la actualización.
   */
  actualizarUsuario(
    usuario: UsuarioModel & { contrasenia?: string }
  ) {
    return this.cliente.put(
      `${this.urlbase}/usuario/actualizar`,
      usuario,
      {
        headers: this.authHeaders(),
        responseType: 'text',
      }
    );
  }

  /**
   * Actualiza un usuario desde el módulo administrativo.
   *
   * @param usuario Información actualizada.
   * @returns Resultado de la actualización.
   */
  adminActualizarUsuario(usuario: UsuarioModel) {
    return this.actualizarUsuario(usuario);
  }

  /**
   * Elimina un usuario mediante su identificador.
   *
   * @param id Identificador del usuario.
   * @returns Resultado de la eliminación.
   */
  eliminarUsuario(id: number) {
    return this.cliente.delete(
      `${this.urlbase}/usuario/eliminar?id=${id}`,
      {
        headers: this.authHeaders(),
        responseType: 'text',
      }
    );
  }
}
