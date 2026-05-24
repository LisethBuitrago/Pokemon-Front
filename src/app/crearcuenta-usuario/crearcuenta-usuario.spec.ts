import { render, screen, fireEvent } from '@testing-library/angular';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CrearCuentaUsuario } from './crearcuenta-usuario';
import { AuthService } from '../services/auth.service';
import { UsuarioService } from '../services/usuario.service';
import { Router } from '@angular/router';
import { of } from 'rxjs';

describe('CrearCuentaUsuario', () => {
  let mockAuthService: any;
  let mockUsuarioService: any;
  let mockRouter: any;

  beforeEach(() => {
    mockAuthService = {
      solicitarCodigo: vi.fn().mockReturnValue(of('1234')),
      registrarUsuario: vi.fn().mockReturnValue(of('OK'))
    };

    mockUsuarioService = {
      traducirTexto: vi.fn().mockReturnValue(of('TITULO|USUARIO|CORREO|CONTRASEÑA|REGISTRAR|VERIFICAR|CÓDIGO'))
    };

    mockRouter = { navigate: vi.fn() };
  });

  it('debe mostrar error si el nombre está vacío al registrar', async () => {
    await render(CrearCuentaUsuario, {
      providers: [
        { provide: AuthService, useValue: mockAuthService },
        { provide: UsuarioService, useValue: mockUsuarioService },
        { provide: Router, useValue: mockRouter }
      ]
    });
    const btn = screen.getByText(/REGISTRAR/i);
    fireEvent.click(btn);
    expect(screen.getByText(/El nombre no puede estar vacío/i)).toBeTruthy();
  });

  it('debe pasar al estado de "esperando codigo" al registrar datos válidos', async () => {
    await render(CrearCuentaUsuario, {
      providers: [
        { provide: AuthService, useValue: mockAuthService },
        { provide: UsuarioService, useValue: mockUsuarioService },
        { provide: Router, useValue: mockRouter }
      ]
    });
    fireEvent.input(screen.getByPlaceholderText('Tu nombre'), { target: { value: 'Ash Ketchup' } });
    fireEvent.input(screen.getByPlaceholderText('tu@email.com'), { target: { value: 'ash@kanto.com' } });
    fireEvent.input(screen.getByPlaceholderText('******'), { target: { value: 'Password123' } });

    fireEvent.click(screen.getByText(/REGISTRAR/i));

    expect(mockAuthService.solicitarCodigo).toHaveBeenCalled();
    expect(screen.getByText(/CÓDIGO DE CORREO/i)).toBeTruthy();
  });
});
