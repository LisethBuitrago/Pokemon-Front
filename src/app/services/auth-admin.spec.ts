import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AuthAdminService } from './auth-admin';


describe('AuthAdminService', () => {
  let service: AuthAdminService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AuthAdminService]
    });
    service = TestBed.inject(AuthAdminService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('debe realizar el login y guardar la sesion en localStorage', () => {
    const mockRespuesta = {
      token: 'admin-token-123',
      rol: 'ADMIN',
      id: 99,
      nombre: 'SuperAdmin'
    };

    service.login('admin@test.com', '12345').subscribe(res => {
      expect(res).toEqual(mockRespuesta);
    });

    const req = httpMock.expectOne('http://localhost:8080/pokemon/auth/login');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ correo: 'admin@test.com', contrasenia: '12345' });

    // Respondemos para que el tap() se ejecute
    req.flush(mockRespuesta);

    // Verificamos que los datos se guardaron correctamente
    expect(localStorage.getItem('admin_token')).toBe('admin-token-123');
    expect(localStorage.getItem('admin_id')).toBe('99');
  });

  it('debe verificar si está autenticado basándose en el token', () => {
    localStorage.setItem('admin_token', 'token-valido');
    expect(service.estaAutenticadoAdmin()).toBe(true);

    localStorage.removeItem('admin_token');
    expect(service.estaAutenticadoAdmin()).toBe(false);
  });

  it('debe limpiar el localStorage al cerrar sesión', () => {
    localStorage.setItem('admin_token', 'token');
    localStorage.setItem('admin_nombre', 'Admin');

    service.cerrarSesionAdmin();

    expect(localStorage.getItem('admin_token')).toBeNull();
    expect(localStorage.getItem('admin_nombre')).toBeNull();
  });
});
