import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PokemonModel } from '../models/pokemon.model';
import { GritoPokemonModel } from '../models/grito-pokemon.model';
import { SpriteItemModel } from '../models/sprite-item.model';
/**
 * Servicio encargado de gestionar todas las operaciones
 * relacionadas con Pokémon y comunicación con el backend.
 *
 * Funcionalidades:
 * - Consultar Pokémon.
 * - Actualizar información.
 * - Capturar y liberar Pokémon.
 * - Obtener sprites y sonidos.
 * - Gestionar Pokémon salvajes.
 * - Manejar selección de Pokémon inicial.
 * - Administrar operaciones para usuarios y administradores.
 *
 * Este servicio utiliza HttpClient para consumir
 * endpoints REST protegidos mediante JWT.
 */
@Injectable({
  providedIn: 'root',
})
export class PokemonService {
  private cliente = inject(HttpClient);
  private readonly urlbase: string = 'https://gpcueb.org/pokemon-pokedes';
  /**
   * Obtiene cabeceras de autenticación para administrador.
   *
   * Recupera el token almacenado en localStorage
   * y genera el encabezado Authorization.
   *
   * @returns Cabeceras HTTP con token administrador.
   */
  private obtenerCabecerasAdmin(): HttpHeaders {
    const token = localStorage.getItem('admin_token');
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }
  /**
   * Obtiene cabeceras de autenticación para usuario.
   *
   * Valida la existencia del token antes de generar
   * el encabezado Authorization.
   *
   * @throws Error si no existe token.
   * @returns Cabeceras HTTP con token usuario.
   */
  private obtenerCabecerasUsuario(): HttpHeaders {
    const token = localStorage.getItem('token');

    if (!token) {
      throw new Error('No hay token en localStorage');
    }

    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
  }
  /**
   * Busca un Pokémon por su ID interno.
   *
   * @param id ID del Pokémon.
   * @returns Observable con la respuesta.
   */
  obtenerPorId(id: number): Observable<any> {
    const params = new HttpParams().set('id', id.toString());

    return this.cliente.get(this.urlbase + '/pokemon/buscarporid', {
      headers: this.obtenerCabecerasAdmin(),
      params,
      observe: 'response',
    });
  }
  /**
   * Busca un Pokémon mediante su ID de Pokédex.
   *
   * @param pokeApiId ID de Pokédex.
   * @returns Observable con datos del Pokémon.
   */
  obtenerPorPokedexId(pokeApiId: number): Observable<any> {
    return this.cliente.get(`${this.urlbase}/pokemon/pokedex/${pokeApiId}`, {
      headers: this.obtenerCabecerasAdmin(),
      observe: 'response',
    });
  }
  /**
   * Obtiene todos los Pokémon registrados.
   *
   * @returns Lista completa de Pokémon.
   */
  mostrarTodos(): Observable<any> {
    return this.cliente.get<PokemonModel[]>(this.urlbase + '/pokemon/mostrartodo', {
      headers: this.obtenerCabecerasAdmin(),
      observe: 'response',
    });
  }
  /**
   * Actualiza información de un Pokémon.
   *
   * Datos actualizables:
   * - Apodo
   * - Nivel
   * - Experiencia
   * - Salud
   * - Ataques
   * - Estado
   *
   * @param id ID Pokémon.
   * @param apodo Nombre personalizado.
   * @param nivel Nivel actual.
   * @param exp Experiencia acumulada.
   * @param hpA Salud actual.
   * @param hpM Salud máxima.
   * @param at1 Ataque 1.
   * @param at2 Ataque 2.
   * @param at3 Ataque 3.
   * @param at4 Ataque 4.
   * @param estado Estado actual.
   */
  actualizarPokemon(
    id: number,
    apodo: string,
    nivel: number,
    exp: number,
    hpA: number,
    hpM: number,
    at1: string,
    at2: string,
    at3: string,
    at4: string,
    estado: string,
  ) {
    const params = new HttpParams()
      .set('id', id.toString())
      .set('apodo', apodo)
      .set('nivel', nivel.toString())
      .set('experienciaAcumulada', exp.toString())
      .set('saludActual', hpA.toString())
      .set('saludMaxima', hpM.toString())
      .set('nombreAtaque1', at1)
      .set('nombreAtaque2', at2)
      .set('nombreAtaque3', at3)
      .set('nombreAtaque4', at4)
      .set('estado', estado);

    return this.cliente.put(this.urlbase + '/pokemon/actualizar', null, {
      headers: this.obtenerCabecerasAdmin(),
      params,
      responseType: 'text',
    });
  }
  /**
   * Libera un Pokémon del inventario del usuario.
   *
   * @param id ID del Pokémon.
   */
  liberarPokemon(id: number) {
    return this.cliente.delete(this.urlbase + '/pokemon/liberar?id=' + id, {
      headers: this.obtenerCabecerasAdmin(),
      responseType: 'text',
    });
  }
  /**
   * Busca Pokémon asociados a un entrenador.
   *
   * @param idUsuarioPropietario ID usuario propietario.
   * @returns Lista de Pokémon.
   */
  buscarPorEntrenador(idUsuarioPropietario: number) {
    return this.cliente.get<PokemonModel[]>(
      this.urlbase + '/pokemon/buscarporentrenador?idUsuarioPropietario=' + idUsuarioPropietario,
      {
        headers: this.obtenerCabecerasUsuario(),
        observe: 'response',
      },
    );
  }
  /**
   * Busca Pokémon por apodo.
   *
   * @param apodo Nombre o alias.
   * @returns Lista de resultados.
   */
  buscarPorApodo(apodo: string) {
    return this.cliente.get<PokemonModel[]>(
      this.urlbase + '/pokemon/buscarporapodo?apodo=' + encodeURIComponent(apodo),
      {
        headers: this.obtenerCabecerasAdmin(),
        observe: 'response',
      },
    );
  }
  /**
   * Obtiene sprite frontal de un Pokémon.
   *
   * @param id ID Pokémon.
   * @returns Sprite frontal.
   */
  getSpriteFrente(id: number) {
    return this.cliente.get<SpriteItemModel>(this.urlbase + '/pokemon/' + id + '/sprites/front', {
      headers: this.obtenerCabecerasAdmin(),
      observe: 'response',
    });
  }
  /**
   * Obtiene sprite trasero de un Pokémon.
   *
   * @param id ID Pokémon.
   * @returns Sprite trasero.
   */
  getSpriteAtras(id: number) {
    return this.cliente.get<SpriteItemModel>(this.urlbase + '/pokemon/' + id + '/sprites/back', {
      headers: this.obtenerCabecerasAdmin(),
      observe: 'response',
    });
  }
  /**
   * Obtiene sonido o grito del Pokémon.
   *
   * @param id ID Pokémon.
   * @returns Archivo de sonido.
   */
  getGrito(id: number) {
    return this.cliente.get<GritoPokemonModel>(this.urlbase + '/pokemon/' + id + '/grito', {
      headers: this.obtenerCabecerasAdmin(),
      observe: 'response',
    });
  }
  /**
   * Obtiene la historia traducida
   * de una especie Pokémon.
   *
   * @param id ID Pokémon.
   * @param idioma Idioma solicitado.
   * @returns Historia traducida.
   */
  obtenerHistoriaTraducida(id: number, idioma: string) {
    return this.cliente.get(
      this.urlbase + '/pokemon/' + id + '/historia?idioma=' + encodeURIComponent(idioma),
      {
        headers: this.obtenerCabecerasAdmin(),
        observe: 'response',
        responseType: 'text',
      },
    );
  }
  /**
   * Permite seleccionar Pokémon inicial.
   *
   * @param tipo Tipo seleccionado.
   * @returns Confirmación de selección.
   */
  elegirStarter(tipo: string) {
    return this.cliente.post(this.urlbase + '/pokemon/starter?tipo=' + tipo, null, {
      headers: new HttpHeaders({
        Authorization: 'Bearer ' + localStorage.getItem('token'),
      }),
      responseType: 'text',
    });
  }
  /**
   * Obtiene información de un Pokémon salvaje.
   *
   * @param id ID Pokémon.
   * @returns Datos del Pokémon salvaje.
   */
  obtenerPokemonSalvaje(id: number) {
    return this.cliente.get<any>(this.urlbase + '/pokemon/salvaje/' + id, {
      headers: this.obtenerCabecerasUsuario(),
      observe: 'response',
    });
  }
  /**
   * Captura un Pokémon.
   *
   * @param pokemon Datos del Pokémon.
   * @returns Confirmación captura.
   */
  capturarPokemon(pokemon: PokemonModel) {
    return this.cliente.post(this.urlbase + '/pokemon/capturar', pokemon, {
      headers: this.obtenerCabecerasUsuario(),
      responseType: 'text',
    });
  }
  /**
   * Guarda registro histórico
   * de una captura realizada.
   *
   * @param datos Información captura.
   */
  registrarHistorialCaptura(datos: any) {
    return this.cliente.post(`${this.urlbase}/captura/registrar`, datos, {
      headers: this.obtenerCabecerasUsuario(),
    });
  }
  /**
   * Obtiene todos los Pokémon
   * desde el panel administrador.
   *
   * @returns Lista completa.
   */
  mostrarTodosAdmin(): Observable<any> {
    return this.cliente.get<any[]>(this.urlbase + '/pokemon/admin/todos', {
      headers: this.obtenerCabecerasAdmin(),
      observe: 'response',
    });
  }
  /**
   * Obtiene información detallada
   * de una especie Pokémon.
   *
   * @param pokeApiId ID Pokédex.
   */
  obtenerEspecieAdmin(pokeApiId: number): Observable<any> {
    return this.cliente.get(`${this.urlbase}/pokemon/admin/especie/${pokeApiId}`, {
      headers: this.obtenerCabecerasAdmin(),
      observe: 'response',
    });
  }
  /**
   * Obtiene sprite frontal desde
   * funciones administrativas.
   *
   * @param pokeApiId ID Pokédex.
   */
  getSpriteFrenteAdmin(pokeApiId: number): Observable<any> {
    return this.cliente.get<SpriteItemModel>(
      `${this.urlbase}/pokemon/admin/especie/${pokeApiId}/sprites/front`,
      {
        headers: this.obtenerCabecerasAdmin(),
        observe: 'response',
      },
    );
  }
  /**
   * Obtiene sonido Pokémon desde
   * funciones administrativas.
   *
   * @param pokeApiId ID Pokédex.
   */
  getGritoAdmin(pokeApiId: number): Observable<any> {
    return this.cliente.get<GritoPokemonModel>(
      `${this.urlbase}/pokemon/admin/especie/${pokeApiId}/grito`,
      {
        headers: this.obtenerCabecerasAdmin(),
        observe: 'response',
      },
    );
  }
  /**
   * Actualiza configuración personalizada
   * del Pokémon del usuario.
   *
   * @param pokemon Datos actualizados.
   */
  actualizarConfiguracion(pokemon: any) {
    const token = localStorage.getItem('token');

    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    return this.cliente.put(`${this.urlbase}/pokemon/actualizar-configuracion`, pokemon, {
      headers,
    });
  }
  /**
   * Devuelve instancia del cliente HTTP.
   *
   * @returns Cliente HTTP.
   */
  public get clienteHttp() {
    return this.cliente;
  }
  /**
   * Devuelve instancia del cliente HTTP.
   *
   * @returns Cliente HTTP.
   */
  actualizarPokemonUsuario(
    id: number,
    apodo: string,
    nivel: number,
    exp: number,
    hpA: number,
    hpM: number,
    at1: string,
    at2: string,
    at3: string,
    at4: string,
    estado: string,
  ) {
    const params = new HttpParams()
      .set('id', id.toString())
      .set('apodo', apodo)
      .set('nivel', nivel.toString())
      .set('experienciaAcumulada', exp.toString())
      .set('saludActual', hpA.toString())
      .set('saludMaxima', hpM.toString())
      .set('nombreAtaque1', at1)
      .set('nombreAtaque2', at2)
      .set('nombreAtaque3', at3)
      .set('nombreAtaque4', at4)
      .set('estado', estado);

    return this.cliente.put(this.urlbase + '/pokemon/actualizar', null, {
      headers: this.obtenerCabecerasUsuario(),
      params,
      responseType: 'text',
    });
  }
}
