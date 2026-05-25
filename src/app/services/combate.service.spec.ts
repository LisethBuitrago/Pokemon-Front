import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CombateService } from './combate.service';
import { CombateModel } from '../models/combate.model';

describe('CombateService', () => {
  let service: CombateService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [CombateService]
    });
    service = TestBed.inject(CombateService);
    httpMock = TestBed.inject(HttpTestingController);
    localStorage.setItem('token', 'fake-jwt-token');
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('debe registrar un combate correctamente', () => {
    const mockCombate: CombateModel = { id: 1, ganador: 'Ash' } as unknown as CombateModel;

    service.registrarCombate(mockCombate).subscribe(res => {
      expect(res.body).toEqual(mockCombate);
    });

    const req = httpMock.expectOne('http://localhost:8080/combate/registrar');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(mockCombate);
    req.flush(mockCombate);
  });

  it('debe obtener el historial de combates por idUser', () => {
    const mockHistorial: CombateModel[] = [{ id: 1 } as CombateModel];

    service.obtenerHistorial(10).subscribe(res => {
      expect(res.body).toEqual(mockHistorial);
    });

    const req = httpMock.expectOne('http://localhost:8080/combate/historial?idUser=10');
    expect(req.request.method).toBe('GET');
    req.flush(mockHistorial);
  });

  it('debe calcular el daño incluyendo el token en los headers', () => {
    const payload = { ataque: 50, defensa: 30 };

    service.calcularDanio(payload).subscribe(res => {
      expect(res).toBe(20);
    });

    const req = httpMock.expectOne('http://localhost:8080/combate/calcular-danio');
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('Authorization')).toBe('Bearer fake-jwt-token');
    req.flush(20);
  });
});
