import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class TiendaService {
  private cliente = inject(HttpClient);
  private readonly urlbase: string = 'http://localhost:8080/tienda';

  comprarItem(idUsuario: number, idItem: number) {
    return this.cliente.post(
      `${this.urlbase}/comprar?idUsuario=${idUsuario}&idItem=${idItem}`,
      null,
      {
        observe: 'response',
        responseType: 'text'
      }
    );
  }
}
