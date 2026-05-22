import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PokemonModel } from '../models/pokemon.model';
import { GritoPokemonModel } from '../models/grito-pokemon.model';
import { SpriteItemModel } from '../models/sprite-item.model';

@Injectable({
  providedIn: 'root',
})
export class PokemonService {
  private cliente = inject(HttpClient);
  private readonly urlbase: string = 'http://localhost:8080';

  /**
   * Helpers para obtener las cabeceras de autenticación
   */
  private obtenerCabecerasAdmin(): HttpHeaders {
    const token = localStorage.getItem('admin_token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  private obtenerCabecerasUsuario(): HttpHeaders {
    const token = localStorage.getItem('token');
    console.log('TOKEN ENVIADO:', token);
    if (!token) {
      throw new Error('No hay token en localStorage');
    }
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
  }

  /**
   * Obtiene un Pokémon específico por su ID único
   */
  obtenerPorId(id: number): Observable<any> {
    const params = new HttpParams().set('id', id.toString());
    return this.cliente.get(this.urlbase + '/pokemon/buscarporid', {
      headers: this.obtenerCabecerasAdmin(),
      params: params,
      observe: 'response'
    });
  }

  /**
   * Llama al endpoint exclusivo del catálogo para buscar por número de Pokédex
   */
  obtenerPorPokedexId(pokeApiId: number): Observable<any> {
    return this.cliente.get(`${this.urlbase}/pokemon/pokedex/${pokeApiId}`, {
      headers: this.obtenerCabecerasAdmin(),
      observe: 'response'
    });
  }

  /**
   * Registra un nuevo Pokémon capturado por un usuario
   */
  capturarPokemon(
    pokeApiId: number, apodo: string, nivel: number, experienciaAcumulada: number,
    saludActual: number, saludMaxima: number, nombreAtaque1: string,
    nombreAtaque2: string, nombreAtaque3: string, nombreAtaque4: string, estado: string
  ) {
    return this.cliente.post(
      this.urlbase + '/pokemon/capturar?pokeApiId=' + pokeApiId +
      '&apodo=' + encodeURIComponent(apodo) + '&nivel=' + nivel +
      '&experienciaAcumulada=' + experienciaAcumulada + '&saludActual=' + saludActual +
      '&saludMaxima=' + saludMaxima + '&nombreAtaque1=' + encodeURIComponent(nombreAtaque1) +
      '&nombreAtaque2=' + encodeURIComponent(nombreAtaque2) + '&nombreAtaque3=' + encodeURIComponent(nombreAtaque3) +
      '&nombreAtaque4=' + encodeURIComponent(nombreAtaque4) + '&estado=' + encodeURIComponent(estado) +
      '&idUsuarioPropietario=' + localStorage.getItem('userId'),
      null,
      { headers: this.obtenerCabecerasUsuario(), responseType: 'text' }
    );
  }

  /**
   * Retorna todos los Pokémon registrados en la base de datos global
   */
  mostrarTodos(): Observable<any> {
    return this.cliente.get<PokemonModel[]>(this.urlbase + '/pokemon/mostrartodo', {
      headers: this.obtenerCabecerasAdmin(),
      observe: 'response',
    });
  }

  /**
   * Actualiza las estadísticas de un Pokémon
   */
  actualizarPokemon(
    id: number, apodo: string, nivel: number, experienciaAcumulada: number,
    saludActual: number, saludMaxima: number, nombreAtaque1: string,
    nombreAtaque2: string, nombreAtaque3: string, nombreAtaque4: string, estado: string
  ) {
    return this.cliente.put(
      this.urlbase + '/pokemon/actualizar?id=' + id +
      '&apodo=' + encodeURIComponent(apodo) + '&nivel=' + nivel +
      '&experienciaAcumulada=' + experienciaAcumulada + '&saludActual=' + saludActual +
      '&saludMaxima=' + saludMaxima + '&nombreAtaque1=' + encodeURIComponent(nombreAtaque1) +
      '&nombreAtaque2=' + encodeURIComponent(nombreAtaque2) + '&nombreAtaque3=' + encodeURIComponent(nombreAtaque3) +
      '&nombreAtaque4=' + encodeURIComponent(nombreAtaque4) + '&estado=' + encodeURIComponent(estado),
      null,
      { headers: this.obtenerCabecerasAdmin(), responseType: 'text' }
    );
  }

  /**
   * Libera un Pokémon
   */
  liberarPokemon(id: number) {
    return this.cliente.delete(this.urlbase + '/pokemon/liberar?id=' + id, {
      headers: this.obtenerCabecerasAdmin(),
      responseType: 'text',
    });
  }

  /**
   * Busca todos los Pokémon que pertenecen a un mismo jugador
   */
  buscarPorEntrenador(idUsuarioPropietario: number) {
    return this.cliente.get<PokemonModel[]>(
      this.urlbase + '/pokemon/buscarporentrenador?idUsuarioPropietario=' + idUsuarioPropietario,
      { headers: this.obtenerCabecerasAdmin(), observe: 'response' }
    );
  }

  /**
   * Busca un Pokémon por su apodo
   */
  buscarPorApodo(apodo: string) {
    return this.cliente.get<PokemonModel[]>(
      this.urlbase + '/pokemon/buscarporapodo?apodo=' + encodeURIComponent(apodo),
      { headers: this.obtenerCabecerasAdmin(), observe: 'response' }
    );
  }

  /**
   * Obtiene el sprite de frente
   */
  getSpriteFrente(id: number) {
    return this.cliente.get<SpriteItemModel>(
      this.urlbase + '/pokemon/' + id + '/sprites/front',
      { headers: this.obtenerCabecerasAdmin(), observe: 'response' }
    );
  }

  /**
   * Obtiene el sprite de atrás
   */
  getSpriteAtras(id: number) {
    return this.cliente.get<SpriteItemModel>(
      this.urlbase + '/pokemon/' + id + '/sprites/back',
      { headers: this.obtenerCabecerasAdmin(), observe: 'response' }
    );
  }

  /**
   * Obtiene el grito del Pokémon
   */
  getGrito(id: number) {
    return this.cliente.get<GritoPokemonModel>(
      this.urlbase + '/pokemon/' + id + '/grito',
      { headers: this.obtenerCabecerasAdmin(), observe: 'response' }
    );
  }

  /**
   * Obtiene la historia traducida
   */
  obtenerHistoriaTraducida(id: number, idioma: string) {
    return this.cliente.get(
      this.urlbase + '/pokemon/' + id + '/historia?idioma=' + encodeURIComponent(idioma),
      { headers: this.obtenerCabecerasAdmin(), observe: 'response', responseType: 'text' }
    );
  }

  elegirStarter(tipo: string) {
    const headers = new HttpHeaders({
      'Authorization': 'Bearer ' + localStorage.getItem('token')
    });
    return this.cliente.post(
      this.urlbase + '/pokemon/starter?tipo=' + tipo,
      null,
      { headers, responseType: 'text' }
    );
  }

  obtenerPokemonSalvaje(id: number) {
    return this.cliente.get<any>(
      this.urlbase + '/pokemon/salvaje/' + id,
      { headers: this.obtenerCabecerasUsuario(), observe: 'response' }
    );
  }

  // =========================================================================
  // --- MÉTODOS DE ADMINISTRADOR (Nuevos Integrados) ---
  // =========================================================================

  mostrarTodosAdmin(): Observable<any> {
    return this.cliente.get<any[]>(this.urlbase + '/pokemon/admin/todos', {
      headers: this.obtenerCabecerasAdmin(),
      observe: 'response',
    });
  }

  obtenerEspecieAdmin(pokeApiId: number): Observable<any> {
    return this.cliente.get(`${this.urlbase}/pokemon/admin/especie/${pokeApiId}`, {
      headers: this.obtenerCabecerasAdmin(),
      observe: 'response'
    });
  }

  getSpriteFrenteAdmin(pokeApiId: number): Observable<any> {
    return this.cliente.get<SpriteItemModel>(`${this.urlbase}/pokemon/admin/especie/${pokeApiId}/sprites/front`, {
      headers: this.obtenerCabecerasAdmin(),
      observe: 'response'
    });
  }

  getGritoAdmin(pokeApiId: number): Observable<any> {
    return this.cliente.get<GritoPokemonModel>(`${this.urlbase}/pokemon/admin/especie/${pokeApiId}/grito`, {
      headers: this.obtenerCabecerasAdmin(),
      observe: 'response'
    });
  }
}
