import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CentroPokemonService } from './centro-pokemon.service';

describe('CentroPokemonService', () => {
  let service: CentroPokemonService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [CentroPokemonService]
    });
    service = TestBed.inject(CentroPokemonService);
    httpMock = TestBed.inject(HttpTestingController);

    // Configuramos un token de prueba
    localStorage.setItem('token', 'fake-user-token');
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('debe curar un pokemon enviando el token en el header', () => {
    const idPokemon = 25;

    service.curarPokemon(idPokemon).subscribe(res => {
      expect(res.body).toBe('Curado');
    });

    const req = httpMock.expectOne(`http://localhost:8080/centropokemon/curar?idPokemon=${idPokemon}`);
    expect(req.request.method).toBe('POST');
    // Verificamos que el header de autorización exista
    expect(req.request.headers.get('Authorization')).toBe('Bearer fake-user-token');

    req.flush('Curado');
  });

  it('debe curar el equipo enviando un array de IDs y el token', () => {
    const ids = [1, 4, 7];

    service.curarEquipo(ids).subscribe(res => {
      expect(res.body).toBe('Equipo Curado');
    });

    const req = httpMock.expectOne('http://localhost:8080/centropokemon/curarEquipo');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(ids);
    expect(req.request.headers.get('Authorization')).toBe('Bearer fake-user-token');

    req.flush('Equipo Curado');
  });
});
