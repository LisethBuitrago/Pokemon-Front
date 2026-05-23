import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CombateModel } from '../models/combate.model';

@Injectable({
  providedIn: 'root',
})
export class CombateService {
  private cliente = inject(HttpClient);
  private readonly urlbase: string = 'http://localhost:8080/combate';

  /**
   * Registra un nuevo pokemon enviando el objeto CombateDTO en el cuerpo.
   * Basado en: @PostMapping("/registrar")
   */
  registrarCombate(datosCombate: CombateModel) {
    return this.cliente.post<CombateModel>(
      `${this.urlbase}/registrar`,
      datosCombate,
      { observe: 'response' }
    );
  }

  /**
   * Obtiene la lista de combates de un usuario por su ID.
   * Basado en: @GetMapping("/historial") con @RequestParam Long idUser
   */
  obtenerHistorial(idUser: number) {
    return this.cliente.get<CombateModel[]>(
      `${this.urlbase}/historial?idUser=${idUser}`,
      { observe: 'response' }
    );
  }

  calcularDanio(payload: any) {

    const token = localStorage.getItem('token');

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    return this.http.post(
      'http://localhost:8080/combate/calcular-danio',
      payload,
      { headers }
    );
  }
}
