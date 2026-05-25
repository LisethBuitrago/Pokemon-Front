import '@angular/compiler';
import { render, screen, fireEvent } from '@testing-library/angular';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AdminEntrenadores } from './admin-entrenadores';
import { UsuarioService } from '../services/usuario.service';
import { Router } from '@angular/router';
import { of } from 'rxjs';

describe('AdminEntrenadores', () => {
  let mockUsuarioService: any;
  let mockRouter: any;

  beforeEach(() => {
    mockUsuarioService = {
      getUsuarios: vi.fn().mockReturnValue(of({ body: [{ id: 1, nombre: 'Ash', correo: 'ash@kanto.com', rol: 'USUARIO' }] })),
      crearUsuario: vi.fn().mockReturnValue(of('OK')),
      eliminarUsuario: vi.fn().mockReturnValue(of('OK'))
    };

    mockRouter = { navigate: vi.fn() };
  });

  it('debe cargar la lista de usuarios al inicializar', async () => {
    const { fixture } = await render(AdminEntrenadores, {
      componentProviders: [
        { provide: UsuarioService, useValue: mockUsuarioService },
        { provide: Router, useValue: mockRouter }
      ]
    });

    fixture.detectChanges();

    expect(mockUsuarioService.getUsuarios).toHaveBeenCalled();
    expect(await screen.findByText(/Ash/i)).toBeTruthy();
  });

  it('debe cambiar al modo "crear" al pulsar el botón Nuevo', async () => {
    const { fixture } = await render(AdminEntrenadores, {
      componentProviders: [
        { provide: UsuarioService, useValue: mockUsuarioService },
        { provide: Router, useValue: mockRouter }
      ]
    });

    fixture.detectChanges();

    const btnNuevo = screen.getByText(/＋ NUEVO/i);
    fireEvent.click(btnNuevo);

    fixture.detectChanges();

    expect(screen.getByText(/REGISTRAR NUEVO ENTRENADOR/i)).toBeTruthy();
  });

  it('debe validar que el nombre sea obligatorio antes de crear', async () => {
    const { fixture } = await render(AdminEntrenadores, {
      componentProviders: [
        { provide: UsuarioService, useValue: mockUsuarioService },
        { provide: Router, useValue: mockRouter }
      ]
    });

    fixture.detectChanges();

    fireEvent.click(screen.getByText(/＋ NUEVO/i));
    fixture.detectChanges();

    fireEvent.click(screen.getByText(/✔ CONFIRMAR/i));
    fixture.detectChanges();

    expect(screen.getByText(/El nombre es obligatorio/i)).toBeTruthy();
  });
});
