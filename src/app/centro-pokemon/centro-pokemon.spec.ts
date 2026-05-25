import '@angular/compiler';
import { render, screen } from '@testing-library/angular';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { CentroPokemon } from './centro-pokemon';
import { CentroPokemonService } from '../services/centro-pokemon.service';
import { JuegoService } from '../services/juego.service';
import { PokemonService } from '../services/pokemon.service';
import { Router } from '@angular/router';
import { of } from 'rxjs';

describe('CentroPokemon', () => {
  let mockCentroService: any;
  let mockJuegoService: any;
  let mockPokemonService: any;
  let mockRouter: any;

  beforeEach(() => {
    vi.useFakeTimers();
    mockCentroService = { curarEquipo: vi.fn().mockReturnValue(of({ body: 'OK' })) };
    mockJuegoService = { generoSeleccionado: 'hombre' };
    mockPokemonService = { buscarPorEntrenador: vi.fn().mockReturnValue(of({ body: [] })) };
    mockRouter = { navigate: vi.fn() };
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('debe inicializar el personaje y reproducir audio', async () => {
    window.HTMLMediaElement.prototype.play = vi.fn().mockResolvedValue(undefined);

    const { fixture } = await render(CentroPokemon, {
      componentProviders: [
        { provide: CentroPokemonService, useValue: mockCentroService },
        { provide: JuegoService, useValue: mockJuegoService },
        { provide: PokemonService, useValue: mockPokemonService },
        { provide: Router, useValue: mockRouter }
      ]
    });

    fixture.detectChanges();

    const personaje = screen.getByRole('generic', { hidden: true });
    expect(personaje.className).toContain('personaje');
  });

  it('debe detectar una colisión y no permitir el movimiento', async () => {
    const { fixture } = await render(CentroPokemon, {
      componentProviders: [
        { provide: CentroPokemonService, useValue: mockCentroService },
        { provide: JuegoService, useValue: mockJuegoService },
        { provide: PokemonService, useValue: mockPokemonService },
        { provide: Router, useValue: mockRouter }
      ]
    });

    fixture.detectChanges();

    const comp = fixture.componentInstance;
    const posInicialY = comp.pY;

    comp.moverPersonaje('w');
    fixture.detectChanges();

    expect(comp.pY).toBe(posInicialY);
  });
});
