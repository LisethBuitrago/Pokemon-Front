import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TiendaService } from './tienda.service';

describe('TiendaService', () => {
  let service: TiendaService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [TiendaService]
    });
    service = TestBed.inject(TiendaService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe realizar la compra de un item enviando correctamente los parámetros', () => {
    const idUsuario = 10;
    const idItem = 500;

    service.comprarItem(idUsuario, idItem).subscribe(res => {
      expect(res.body).toBe('Compra exitosa');
    });

    // Validamos que la URL se construye correctamente con los query params
    const req = httpMock.expectOne(
      `http://localhost:8080/tienda/comprar?idUsuario=${idUsuario}&idItem=${idItem}`
    );

    expect(req.request.method).toBe('POST');
    // Verificamos que no se envíe cuerpo en el POST (null)
    expect(req.request.body).toBeNull();

    req.flush('Compra exitosa');
  });
});
