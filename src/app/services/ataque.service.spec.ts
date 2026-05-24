import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AtaqueService } from './ataque.service';

describe('AtaqueService', () => {
  let service: AtaqueService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AtaqueService]
    });
    service = TestBed.inject(AtaqueService);
    httpMock = TestBed.inject(HttpTestingController);
    localStorage.setItem('admin_token', 'fake-admin-token');
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('debe obtener todos los ataques', () => {
    const mockData = [{ nombre: 'Impactrueno', tipo: 'Electrico' }];

    service.getAtaques().subscribe(res => {
      expect(res.body).toEqual(mockData);
    });

    const req = httpMock.expectOne('http://localhost:8080/ataque/mostrartodo');
    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });

  it('debe crear un ataque correctamente', () => {
    service.crearAtaque('Lanzallamas', 'Fuego', 90, 100).subscribe(res => {
      expect(res).toBe('Creado');
    });

    const req = httpMock.expectOne(req =>
      req.url.includes('/ataque/crear') &&
      req.url.includes('nombre=Lanzallamas')
    );
    expect(req.request.method).toBe('POST');
    req.flush('Creado');
  });

  it('debe enviar el token de admin en getAtaquesAdmin', () => {
    service.getAtaquesAdmin().subscribe();

    const req = httpMock.expectOne('http://localhost:8080/ataque/mostrartodo');
    expect(req.request.headers.has('Authorization')).toBe(true);
    expect(req.request.headers.get('Authorization')).toBe('Bearer fake-admin-token');
    req.flush({});
  });

  it('debe eliminar un ataque por ID', () => {
    service.eliminarAtaque(1).subscribe(res => {
      expect(res).toBe('Eliminado');
    });

    const req = httpMock.expectOne('http://localhost:8080/ataque/eliminar?id=1');
    expect(req.request.method).toBe('DELETE');
    req.flush('Eliminado');
  });
});
