import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { UsuarioService } from './usuario.service';
import { UsuarioModel } from '../models/usuario.model';

describe('UsuarioService', () => {
  let service: UsuarioService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [UsuarioService]
    });
    service = TestBed.inject(UsuarioService);
    httpMock = TestBed.inject(HttpTestingController);
    localStorage.setItem('admin_token', 'super-secret-admin-token');
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('debe enviar el token de admin en las peticiones que requieren auth', () => {
    service.getUsuarios().subscribe();

    const req = httpMock.expectOne('http://localhost:8080/usuario/mostrartodo');
    expect(req.request.headers.get('Authorization')).toBe('Bearer super-secret-admin-token');
    req.flush([]);
  });

  it('debe realizar el login correctamente (sin headers de auth)', () => {
    service.login('test@test.com', '12345').subscribe(res => {
      expect(res).toBe('Login Exitoso');
    });

    const req = httpMock.expectOne(req =>
      req.url.includes('/usuario/login') &&
      req.params.get('correo') === 'test@test.com'
    );
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush('Login Exitoso');
  });

  it('debe crear un usuario y enviar los headers de auth', () => {
    const mockUser = { nombre: 'Ash', contrasenia: '123' } as any;

    service.crearUsuario(mockUser).subscribe(res => {
      expect(res).toBe('Usuario Creado');
    });

    const req = httpMock.expectOne('http://localhost:8080/usuario/crear');
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('Authorization')).toBe('Bearer super-secret-admin-token');
    req.flush('Usuario Creado');
  });

  it('debe eliminar un usuario por ID', () => {
    service.eliminarUsuario(99).subscribe();

    const req = httpMock.expectOne('http://localhost:8080/usuario/eliminar?id=99');
    expect(req.request.method).toBe('DELETE');
    req.flush('Eliminado');
  });
});
