import '@angular/compiler';
import { render, screen, fireEvent } from '@testing-library/angular';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AdminPokemon } from './admin-pokemon';
import { PokemonService } from '../services/pokemon.service';
import { AuthAdminService } from '../services/auth-admin';
import { Router } from '@angular/router';
import { of } from 'rxjs';

describe('AdminPokemon', () => {
  let mockPokemonService: any;
  let mockAuthService: any;
  let mockRouter: any;

  beforeEach(() => {
    const pokemonMock = [
      { pokeApiId: 1, nombre: 'Bulbasaur', tipos: ['planta', 'veneno'] },
      { pokeApiId: 4, nombre: 'Charmander', tipos: ['fuego'] }
    ];

    mockPokemonService = {
      mostrarTodosAdmin: vi.fn().mockReturnValue(of({ body: pokemonMock }))
    };

    mockAuthService = { cerrarSesionAdmin: vi.fn() };
    mockRouter = { navigate: vi.fn() };
  });

  it('debe cargar y listar pokémones al inicializar', async () => {
    const { fixture } = await render(AdminPokemon, {
      componentProviders: [
        { provide: PokemonService, useValue: mockPokemonService },
        { provide: AuthAdminService, useValue: mockAuthService },
        { provide: Router, useValue: mockRouter }
      ]
    });

    fixture.detectChanges();

    expect(mockPokemonService.mostrarTodosAdmin).toHaveBeenCalled();
    expect(await screen.findByText(/BULBASAUR/i)).toBeTruthy();
  });

  it('debe filtrar la lista al buscar por nombre', async () => {
    const { fixture } = await render(AdminPokemon, {
      componentProviders: [
        { provide: PokemonService, useValue: mockPokemonService },
        { provide: AuthAdminService, useValue: mockAuthService },
        { provide: Router, useValue: mockRouter }
      ]
    });

    fixture.detectChanges();

    const input = screen.getByPlaceholderText(/Buscar por Nombre o ID/i);
    fireEvent.input(input, { target: { value: 'Charmander' } });

    fixture.detectChanges();

    expect(screen.queryByText(/BULBASAUR/i)).toBeNull();
    expect(screen.getByText(/CHARMANDER/i)).toBeTruthy();
  });

  it('debe navegar a detalles al presionar CONFIGURAR', async () => {
    const { fixture } = await render(AdminPokemon, {
      componentProviders: [
        { provide: PokemonService, useValue: mockPokemonService },
        { provide: AuthAdminService, useValue: mockAuthService },
        { provide: Router, useValue: mockRouter }
      ]
    });

    fixture.detectChanges();

    const btn = screen.getByText(/\[ CONFIGURAR \]/i);
    fireEvent.click(btn);

    fixture.detectChanges();

    expect(mockRouter.navigate).toHaveBeenCalledWith(['/pokemon-detalle'], {
      queryParams: { pokeApiId: 1 }
    });
  });
});
