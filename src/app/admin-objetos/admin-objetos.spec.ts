import '@angular/compiler';
import { render, screen, fireEvent } from '@testing-library/angular';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AdminObjetos } from './admin-objetos';
import { InventarioService } from '../services/inventario.service';
import { Router } from '@angular/router';
import { of } from 'rxjs';

describe('AdminObjetos', () => {
  let mockInvService: any;
  let mockRouter: any;

  beforeEach(() => {
    const objetosMock = [
      { id: 1, idItem: 101, nombre: 'POCION' },
      { id: 2, idItem: 102, nombre: 'ANTIDOTO' }
    ];

    mockInvService = {
      listarCatalogo: vi.fn().mockReturnValue(of(objetosMock))
    };

    mockRouter = { navigate: vi.fn() };
  });

  it('debe cargar y listar los objetos al inicializar', async () => {
    const { fixture } = await render(AdminObjetos, {
      componentProviders: [
        { provide: InventarioService, useValue: mockInvService },
        { provide: Router, useValue: mockRouter }
      ]
    });

    fixture.detectChanges();

    expect(mockInvService.listarCatalogo).toHaveBeenCalled();
    expect(await screen.findByText(/POCION/i)).toBeTruthy();
  });

  it('debe filtrar objetos cuando se escribe en el buscador', async () => {
    const { fixture } = await render(AdminObjetos, {
      componentProviders: [
        { provide: InventarioService, useValue: mockInvService },
        { provide: Router, useValue: mockRouter }
      ]
    });

    fixture.detectChanges();

    const input = screen.getByPlaceholderText(/Buscar objeto.../i);
    fireEvent.input(input, { target: { value: 'ANTIDOTO' } });

    fixture.detectChanges();

    expect(screen.queryByText(/POCION/i)).toBeNull();
    expect(screen.getByText(/ANTIDOTO/i)).toBeTruthy();
  });

  it('debe mostrar alerta si se intenta aceptar sin seleccionar', async () => {
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

    const { fixture } = await render(AdminObjetos, {
      componentProviders: [
        { provide: InventarioService, useValue: mockInvService },
        { provide: Router, useValue: mockRouter }
      ]
    });

    fixture.detectChanges();

    const btnAceptar = screen.getByText(/\[ EDITAR OBJETO \]/i);
    fireEvent.click(btnAceptar);

    fixture.detectChanges();

    expect(alertSpy).toHaveBeenCalledWith("Por favor, selecciona un objeto primero.");
    alertSpy.mockRestore();
  });
});
