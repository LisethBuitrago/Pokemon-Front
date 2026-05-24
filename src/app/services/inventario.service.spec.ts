import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { InventarioService } from './inventario.service';
import { InventarioModel } from '../models/inventario.model';

describe('InventarioService', () => {
  let service: InventarioService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [InventarioService]
    });
    service = TestBed.inject(InventarioService);
    httpMock = TestBed.inject(HttpTestingController);
    localStorage.setItem('admin_token', 'admin-token-123');
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('debe obtener el inventario de la mochila por idUsuario', () => {
    const mockMochila: InventarioModel[] = [
      { id: 1, objeto: 'Poción' } as unknown as InventarioModel,
    ];

    service.verMochila(5).subscribe(res => {
      expect(res.body).toEqual(mockMochila);
    });

    const req = httpMock.expectOne('http://localhost:8080/inventario/mochila?idUsuario=5');
    expect(req.request.method).toBe('GET');
    req.flush(mockMochila);
  });

  it('debe listar el catálogo de inventario incluyendo el token de administrador', () => {
    const mockCatalogo: InventarioModel[] = [
      { id: 10, objeto: 'Pokébola' } as unknown as InventarioModel,
    ];

    service.listarCatalogo().subscribe(res => {
      expect(res).toEqual(mockCatalogo);
    });

    const req = httpMock.expectOne('http://localhost:8080/inventario/listar-todo');
    expect(req.request.method).toBe('GET');
    expect(req.request.headers.get('Authorization')).toBe('Bearer admin-token-123');
    req.flush(mockCatalogo);
  });
});
