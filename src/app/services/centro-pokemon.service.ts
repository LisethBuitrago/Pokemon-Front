import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class CentroPokemonService {
  private cliente = inject(HttpClient);
  // Base URL ajustada al RequestMapping del controlador
  private readonly urlbase: string = 'http://localhost:8080/centropokemon';



  private obtenerCabecerasUsuario(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }

  /**
   * Envía una petición para curar un Pokémon por su ID.
   * Basado en: @PostMapping("/curar") con @RequestParam long idPokemon
   * * @param idPokemon El identificador único del Pokémon a curar
   * @returns Observable con la respuesta del servidor (texto: "Curado" o "No encontrado")
   */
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
  /**
   * Envía una petición para curar a todo el equipo de una vez.
   * Basado en: @PostMapping("/curarEquipo") con @RequestBody List<Long> idsPokemon
   */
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
