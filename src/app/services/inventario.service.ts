import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { InventarioModel } from '../models/inventario.model';

@Injectable({
  providedIn: 'root',
})
export class InventarioService {
  private cliente = inject(HttpClient);
  private readonly urlbase: string = 'http://localhost:8080/inventario';

  verMochila(idUsuario: number) {
    return this.cliente.get<InventarioModel[]>(
      `${this.urlbase}/mochila?idUsuario=${idUsuario}`,
      { observe: 'response' }
    );
  }
  listarCatalogo() {
    const token = localStorage.getItem('admin_token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this.cliente.get<InventarioModel[]>(`${this.urlbase}/listar-todo`, {
      headers
    });
  }
}
