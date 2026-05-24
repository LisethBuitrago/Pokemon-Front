import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { PokemonService } from './pokemon.service';

describe('PokemonService', () => {
  let service: PokemonService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [PokemonService]
    });
    service = TestBed.inject(PokemonService);
    httpMock = TestBed.inject(HttpTestingController);

    // Preparar el localStorage para los tests
    localStorage.setItem('admin_token', 'fake-admin-token');
    localStorage.setItem('token', 'fake-user-token');
  });

  afterEach(() => {
    // Asegura que no queden peticiones pendientes
    httpMock.verify();
    localStorage.clear();
  });

  it('debe obtener pokemon por ID con cabeceras de admin', () => {
    const mockRespuesta = { id: 1, nombre: 'Bulbasaur' };

    service.obtenerPorId(1).subscribe(res => {
      expect(res.body).toEqual(mockRespuesta);
    });

    const req = httpMock.expectOne(req =>
      req.url.includes('/pokemon/buscarporid') && req.params.get('id') === '1'
    );

    expect(req.request.method).toBe('GET');
    expect(req.request.headers.get('Authorization')).toBe('Bearer fake-admin-token');

    req.flush(mockRespuesta);
  });

  it('debe enviar una petición POST para elegir starter', () => {
    service.elegirStarter('fuego').subscribe(res => {
      expect(res).toBe('OK');
    });

    const req = httpMock.expectOne(req => req.url.includes('/pokemon/starter'));
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('Authorization')).toBe('Bearer fake-user-token');

    req.flush('OK');
  });

  it('debe actualizar pokemon correctamente', () => {
    service.actualizarPokemon(1, 'Pika', 5, 0, 10, 10, 'A1', 'A2', 'A3', 'A4', 'OK')
      .subscribe(res => {
        expect(res).toBe('Actualizado');
      });

    const req = httpMock.expectOne(req => req.url.includes('/pokemon/actualizar'));
    expect(req.request.method).toBe('PUT');
    req.flush('Actualizado');
  });
});
