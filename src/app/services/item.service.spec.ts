import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ItemService } from './item.service';
import { ItemModel } from '../models/item.model';

describe('ItemService', () => {
  let service: ItemService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ItemService]
    });
    service = TestBed.inject(ItemService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe obtener el catálogo de items', () => {
    const mockCatalogo: ItemModel[] = [
      { id: 1, nombre: 'Poción' } as ItemModel,
      { id: 2, nombre: 'Antídoto' } as ItemModel
    ];

    service.verCatalogo().subscribe(res => {
      expect(res.body).toEqual(mockCatalogo);
    });

    const req = httpMock.expectOne('http://localhost:8080/item/catalogo');
    expect(req.request.method).toBe('GET');
    req.flush(mockCatalogo);
  });
});
