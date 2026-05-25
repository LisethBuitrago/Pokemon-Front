import { render, screen, fireEvent } from '@testing-library/angular';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { LoginUsuario } from './login-usuario';
import { AuthService } from '../services/auth.service';
import { UsuarioService } from '../services/usuario.service';
import { JuegoService } from '../services/juego.service';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';

describe('LoginUsuario', () => {
  let mockAuthService: any;
  let mockUsuarioService: any;
  let mockJuegoService: any;
  let mockRouter: any;

  beforeEach(() => {
    mockAuthService = {
      login: vi.fn(),
      guardarSesion: vi.fn()
    };
    mockUsuarioService = {
      traducirTexto: vi.fn().mockReturnValue(of('LOGIN|EMAIL|PASS|ENTER|QUEST|REGISTER'))
    };
    mockJuegoService = { generoSeleccionado: '' };
    mockRouter = { navigate: vi.fn() };

    vi.stubGlobal('Audio', vi.fn().mockImplementation(() => ({
      play: vi.fn().mockResolvedValue(undefined)
    })));
  });

  it('debe mostrar error al intentar entrar con campos vacíos', async () => {
    await render(LoginUsuario, {
      providers: [
        { provide: AuthService, useValue: mockAuthService },
        { provide: UsuarioService, useValue: mockUsuarioService },
        { provide: JuegoService, useValue: mockJuegoService },
        { provide: Router, useValue: mockRouter }
      ]
    });

    fireEvent.click(screen.getByText(/ENTRAR/i));

    expect(screen.getByText(/¡Ingresa tu correo y contraseña de entrenador!/i)).toBeTruthy();
  });

  it('debe navegar al mapa principal cuando las credenciales son correctas y tiene género', async () => {
    mockAuthService.login.mockReturnValue(of({
      token: 'fake-token',
      role: 'USER',
      id: 1,
      nombre: 'Ash',
      genero: 'hombre'
    }));

    await render(LoginUsuario, {
      providers: [
        { provide: AuthService, useValue: mockAuthService },
        { provide: UsuarioService, useValue: mockUsuarioService },
        { provide: JuegoService, useValue: mockJuegoService },
        { provide: Router, useValue: mockRouter }
      ]
    });

    fireEvent.input(screen.getByPlaceholderText('tu@email.com'), { target: { value: 'ash@kanto.com' } });
    fireEvent.input(screen.getByPlaceholderText('******'), { target: { value: 'Pass1234' } });
    fireEvent.click(screen.getByText(/ENTRAR/i));

    expect(mockAuthService.login).toHaveBeenCalled();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/mapa-principal']);
  });

  it('debe mostrar error si el correo tiene formato inválido', async () => {
    await render(LoginUsuario, {
      providers: [
        { provide: AuthService, useValue: mockAuthService },
        { provide: UsuarioService, useValue: mockUsuarioService },
        { provide: JuegoService, useValue: mockJuegoService },
        { provide: Router, useValue: mockRouter }
      ]
    });

    fireEvent.input(screen.getByPlaceholderText('tu@email.com'), { target: { value: 'correo-invalido' } });
    fireEvent.input(screen.getByPlaceholderText('******'), { target: { value: 'Pass1234' } });
    fireEvent.click(screen.getByText(/ENTRAR/i));

    expect(screen.getByText(/El correo ingresado no es válido/i)).toBeTruthy();
  });
});
