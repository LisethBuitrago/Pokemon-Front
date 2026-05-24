import { render, screen, fireEvent } from '@testing-library/angular';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PokemonDetalle } from './pokemon-detalle';
import { PokemonService } from '../services/pokemon.service';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';

describe('PokemonDetalle', () => {
  let mockPokemonService: any;
  let mockRouter: any;
  let mockActivatedRoute: any;

  beforeEach(() => {
    mockPokemonService = {
      obtenerEspecieAdmin: vi.fn().mockReturnValue(of({
        body: {
          pokeApiId: 25,
          apodo: 'Pikachu',
          nivel: 5,
          estado: 'OK',
          saludMaxima: 35,
          ataque: 55,
          defensa: 40,
          velocidad: 90,
          nombreAtaque1: 'Impactrueno'
        }
      })),
      actualizarConfiguracion: vi.fn().mockReturnValue(of('OK')),
      liberarPokemon: vi.fn().mockReturnValue(of('OK'))
    };

    mockRouter = { navigate: vi.fn() };
    mockActivatedRoute = {
      queryParams: of({ pokeApiId: '25' })
    };
  });

  it('debe cargar y mostrar los detalles del pokemon al iniciar', async () => {
    await render(PokemonDetalle, {
      providers: [
        { provide: PokemonService, useValue: mockPokemonService },
        { provide: Router, useValue: mockRouter },
        { provide: ActivatedRoute, useValue: mockActivatedRoute }
      ]
    });

    expect(screen.getByDisplayValue(/PIKACHU/i)).toBeTruthy();
    expect(mockPokemonService.obtenerEspecieAdmin).toHaveBeenCalledWith(25);
  });

  it('debe llamar a actualizarConfiguracion cuando se hace clic en Aplicar Cambios', async () => {
    const { fixture } = await render(PokemonDetalle, {
      providers: [
        { provide: PokemonService, useValue: mockPokemonService },
        { provide: Router, useValue: mockRouter },
        { provide: ActivatedRoute, useValue: mockActivatedRoute }
      ]
    });

    const btn = screen.getByText(/APLICAR CAMBIOS/i);
    fireEvent.click(btn);

    expect(mockPokemonService.actualizarConfiguracion).toHaveBeenCalled();
  });
});
