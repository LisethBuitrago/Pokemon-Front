import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PokemonModel } from '../models/pokemon.model';
import { GritoPokemonModel } from '../models/grito-pokemon.model';
import { SpriteItemModel } from '../models/sprite-item.model';
import { UsuarioModel } from '../models/usuario.model';

@Injectable({
  providedIn: 'root',
})
export class PokemonService {
  private cliente = inject(HttpClient);
  private readonly urlbase: string = 'http://localhost:8080';

  private obtenerCabecerasAdmin(): HttpHeaders {
    const token = localStorage.getItem('admin_token');
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }

  private obtenerCabecerasUsuario(): HttpHeaders {
    const token = localStorage.getItem('token');

    if (!token) {
      throw new Error('No hay token en localStorage');
    }

    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
  }

  obtenerPorId(id: number): Observable<any> {
    const params = new HttpParams().set('id', id.toString());

    return this.cliente.get(this.urlbase + '/pokemon/buscarporid', {
      headers: this.obtenerCabecerasAdmin(),
      params,
      observe: 'response',
    });
  }

  obtenerPorPokedexId(pokeApiId: number): Observable<any> {
    return this.cliente.get(`${this.urlbase}/pokemon/pokedex/${pokeApiId}`, {
      headers: this.obtenerCabecerasAdmin(),
      observe: 'response',
    });
  }

  mostrarTodos(): Observable<any> {
    return this.cliente.get<PokemonModel[]>(this.urlbase + '/pokemon/mostrartodo', {
      headers: this.obtenerCabecerasAdmin(),
      observe: 'response',
    });
  }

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

  liberarPokemon(id: number) {
    return this.cliente.delete(this.urlbase + '/pokemon/liberar?id=' + id, {
      headers: this.obtenerCabecerasAdmin(),
      responseType: 'text',
    });
  }

  buscarPorEntrenador(idUsuarioPropietario: number) {
    return this.cliente.get<PokemonModel[]>(
      this.urlbase + '/pokemon/buscarporentrenador?idUsuarioPropietario=' + idUsuarioPropietario,
      {
        headers: this.obtenerCabecerasUsuario(),
        observe: 'response',
      },
    );
  }

  buscarPorApodo(apodo: string) {
    return this.cliente.get<PokemonModel[]>(
      this.urlbase + '/pokemon/buscarporapodo?apodo=' + encodeURIComponent(apodo),
      {
        headers: this.obtenerCabecerasAdmin(),
        observe: 'response',
      },
    );
  }

  getSpriteFrente(id: number) {
    return this.cliente.get<SpriteItemModel>(this.urlbase + '/pokemon/' + id + '/sprites/front', {
      headers: this.obtenerCabecerasAdmin(),
      observe: 'response',
    });
  }

  getSpriteAtras(id: number) {
    return this.cliente.get<SpriteItemModel>(this.urlbase + '/pokemon/' + id + '/sprites/back', {
      headers: this.obtenerCabecerasAdmin(),
      observe: 'response',
    });
  }

  getGrito(id: number) {
    return this.cliente.get<GritoPokemonModel>(this.urlbase + '/pokemon/' + id + '/grito', {
      headers: this.obtenerCabecerasAdmin(),
      observe: 'response',
    });
  }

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

  elegirStarter(tipo: string) {
    return this.cliente.post(this.urlbase + '/pokemon/starter?tipo=' + tipo, null, {
      headers: new HttpHeaders({
        Authorization: 'Bearer ' + localStorage.getItem('token'),
      }),
      responseType: 'text',
    });
  }

  obtenerPokemonSalvaje(id: number) {
    return this.cliente.get<any>(this.urlbase + '/pokemon/salvaje/' + id, {
      headers: this.obtenerCabecerasUsuario(),
      observe: 'response',
    });
  }

  capturarPokemon(pokemon: PokemonModel) {
    return this.cliente.post(this.urlbase + '/pokemon/capturar', pokemon, {
      headers: this.obtenerCabecerasUsuario(),
      responseType: 'text',
    });
  }

  registrarHistorialCaptura(datos: any) {
    return this.cliente.post(`${this.urlbase}/captura/registrar`, datos, {
      headers: this.obtenerCabecerasUsuario(),
    });
  }

  mostrarTodosAdmin(): Observable<any> {
    return this.cliente.get<any[]>(this.urlbase + '/pokemon/admin/todos', {
      headers: this.obtenerCabecerasAdmin(),
      observe: 'response',
    });
  }

  obtenerEspecieAdmin(pokeApiId: number): Observable<any> {
    return this.cliente.get(`${this.urlbase}/pokemon/admin/especie/${pokeApiId}`, {
      headers: this.obtenerCabecerasAdmin(),
      observe: 'response',
    });
  }

  getSpriteFrenteAdmin(pokeApiId: number): Observable<any> {
    return this.cliente.get<SpriteItemModel>(
      `${this.urlbase}/pokemon/admin/especie/${pokeApiId}/sprites/front`,
      {
        headers: this.obtenerCabecerasAdmin(),
        observe: 'response',
      },
    );
  }

  getGritoAdmin(pokeApiId: number): Observable<any> {
    return this.cliente.get<GritoPokemonModel>(
      `${this.urlbase}/pokemon/admin/especie/${pokeApiId}/grito`,
      {
        headers: this.obtenerCabecerasAdmin(),
        observe: 'response',
      },
    );
  }

  // Conflicto resuelto: se combinan los HttpParams de Natalia (necesarios para @RequestParam en Spring)
  // con el body del objeto pokemon de main_copy (por si el controlador también usa @RequestBody).
  // El token prioriza admin_token y hace fallback a token de usuario.
  actualizarConfiguracion(pokemon: any) {
    const adminToken = localStorage.getItem('admin_token');
    const userToken = localStorage.getItem('token');
    const token = adminToken || userToken;
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    const params = new HttpParams()
      .set('pokeApiId', pokemon.pokeApiId.toString())
      .set('apodo', pokemon.apodo)
      .set('nivel', pokemon.nivel.toString())
      .set('estado', pokemon.estado);

    return this.cliente.put(`${this.urlbase}/pokemon/actualizar-configuracion`, pokemon, {
      headers,
      params,
    });
  }

  // Getter preservado de main_copy
  public get clienteHttp() {
    return this.cliente;
  }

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