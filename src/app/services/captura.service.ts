import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CapturaModel } from '../models/captura.model';

@Injectable({
  providedIn: 'root',
})
export class CapturaService {
  private cliente = inject(HttpClient);
  private readonly urlbase: string = 'http://localhost:8080/captura';


  registrarCaptura(nuevaCaptura: CapturaModel) {
    return this.cliente.post<CapturaModel>(
      `${this.urlbase}/registrar`,
      nuevaCaptura,
      { observe: 'response' }
    );
  }


  obtenerHistorial(idUsuario: number) {
    return this.cliente.get<CapturaModel[]>(
      `${this.urlbase}/historial?idUsuario=${idUsuario}`,
      { observe: 'response' }
    );
  }
}
