import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AuthService]
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('debe registrar un usuario correctamente', () => {
    const mockDatos = { email: 'test@test.com', password: '123' };

    service.registrarUsuario(mockDatos).subscribe(res => {
      expect(res).toBe('Registrado');
    });

    const req = httpMock.expectOne('http://localhost:8080/pokemon/auth/register');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(mockDatos);
    req.flush('Registrado');
  });

  it('debe guardar la sesión en el localStorage', () => {
    service.guardarSesion('fake-token', 'USER', 1, 'Ash');

    expect(localStorage.getItem('token')).toBe('fake-token');
    expect(localStorage.getItem('rol')).toBe('USER');
    expect(localStorage.getItem('idUsuario')).toBe('1');
    expect(localStorage.getItem('nombreUsuario')).toBe('Ash');
  });

  it('debe solicitar el código de recuperación por correo', () => {
    service.solicitarCodigo('test@test.com', 'Ash').subscribe(res => {
      expect(res).toBe('Enviado');
    });

    const req = httpMock.expectOne(req =>
      req.url.includes('/enviar-codigo') &&
      req.url.includes('correo=test%40test.com') &&
      req.url.includes('nombre=Ash')
    );
    expect(req.request.method).toBe('POST');
    req.flush('Enviado');
  });
});
