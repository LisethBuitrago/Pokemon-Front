import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class CentroPokemonService {
  private cliente = inject(HttpClient);
  private readonly urlbase: string = 'http://localhost:8080/centropokemon';



  private obtenerCabecerasUsuario(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }

  curarPokemon(idPokemon: number) {
    return this.cliente.post(
      `${this.urlbase}/curar?idPokemon=${idPokemon}`,
      null,
      {
        headers: this.obtenerCabecerasUsuario(), // 2. Agregamos las cabeceras aquí
        observe: 'response',
        responseType: 'text'
      }
    );
  }

  curarEquipo(idsPokemon: number[]) {
    return this.cliente.post(
      `${this.urlbase}/curarEquipo`,
      idsPokemon,
      {
        headers: this.obtenerCabecerasUsuario(), // 3. ¡Y lo más importante, las agregamos aquí!
        observe: 'response',
        responseType: 'text'
      }
    );
  }
}
