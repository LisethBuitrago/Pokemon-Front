import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CombateModel } from '../models/combate.model';

@Injectable({
  providedIn: 'root',
})
export class CombateService {
  private cliente = inject(HttpClient);

  private readonly urlbase: string = 'http://localhost:8080/combate';

  registrarCombate(datosCombate: CombateModel) {
    return this.cliente.post<CombateModel>(`${this.urlbase}/registrar`, datosCombate, {
      observe: 'response',
    });
  }

  obtenerHistorial(idUser: number) {
    return this.cliente.get<CombateModel[]>(`${this.urlbase}/historial?idUser=${idUser}`, {
      observe: 'response',
    });
  }

  calcularDanio(payload: any) {
    const token = localStorage.getItem('token');

    console.log('TOKEN ENVIADO:', token);

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });

    return this.cliente.post<number>(`${this.urlbase}/calcular-danio`, payload, {
      headers,
    });
  }
}
