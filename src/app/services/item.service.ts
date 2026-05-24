import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ItemModel } from '../models/item.model';

@Injectable({
  providedIn: 'root',
})
export class ItemService {
  private cliente = inject(HttpClient);
  private readonly urlbase: string = 'http://localhost:8080';

  verCatalogo() {
    return this.cliente.get<ItemModel[]>(this.urlbase + '/item/catalogo', {
      observe: 'response',
    });
  }
}
