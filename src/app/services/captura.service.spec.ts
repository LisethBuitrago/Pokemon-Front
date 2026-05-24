import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CapturaService } from './captura.service';
import { CapturaModel } from '../models/captura.model';

describe('CapturaService', () => {
  let service: CapturaService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [CapturaService]
    });
    service = TestBed.inject(CapturaService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe registrar una captura correctamente', () => {
    const mockCaptura: CapturaModel = {
      idUsuario: 1,
      pokeApiId: 25,
      fecha: '2026-05-23',
    } as unknown as CapturaModel;

    service.registrarCaptura(mockCaptura).subscribe(res => {
      expect(res.body).toEqual(mockCaptura);
    });

    const req = httpMock.expectOne('http://localhost:8080/captura/registrar');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(mockCaptura);

    req.flush(mockCaptura);
  });

  it('debe obtener el historial de capturas por usuario', () => {
    const mockHistorial: CapturaModel[] = [
      { idUsuario: 1, pokeApiId: 1, fecha: '2026-05-20' } as unknown as CapturaModel,
    ];

    service.obtenerHistorial(1).subscribe(res => {
      expect(res.body).toEqual(mockHistorial);
    });

    const req = httpMock.expectOne('http://localhost:8080/captura/historial?idUsuario=1');
    expect(req.request.method).toBe('GET');

    req.flush(mockHistorial);
  });
});
