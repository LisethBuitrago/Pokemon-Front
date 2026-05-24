import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { PokemonService } from '../services/pokemon.service';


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

    localStorage.setItem('token', 'fake-token-usuario');
    localStorage.setItem('admin_token', 'fake-token-admin');
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('debe obtener pokemon por entrenador con cabeceras de usuario', () => {
    const mockRespuesta = [{ nombre: 'Pikachu' }];
    const idUsuario = 1;

    service.buscarPorEntrenador(idUsuario).subscribe((res: { body: any }) => {
      expect(res.body).toEqual(mockRespuesta);
    });

    const req = httpMock.expectOne(`${service['urlbase']}/pokemon/buscarporentrenador?idUsuarioPropietario=1`);
    expect(req.request.method).toBe('GET');
    expect(req.request.headers.get('Authorization')).toBe('Bearer fake-token-usuario');

    req.flush(mockRespuesta);
  });

  it('debe enviar la petición de captura con el método POST', () => {
    const pokemonMock = { id: 1, apodo: 'Pikachu' } as any;

    service.capturarPokemon(pokemonMock).subscribe((res: any) => {
      expect(res).toBe('OK');
    });

    const req = httpMock.expectOne(`${service['urlbase']}/pokemon/capturar`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(pokemonMock);

    req.flush('OK');
  });
});
