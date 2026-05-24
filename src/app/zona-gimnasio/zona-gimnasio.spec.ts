import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ZonaGimnasio } from './zona-gimnasio';
import { PokemonService } from '../services/pokemon.service';
import { CombateService } from '../services/combate.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('ZonaGimnasio Component', () => {
  let component: ZonaGimnasio;
  let pokemonServiceMock: any;
  let combateServiceMock: any;

  beforeEach(async () => {
    // Usamos vi.fn() en lugar de jasmine.createSpyObj
    pokemonServiceMock = {
      buscarPorEntrenador: vi.fn(),
      obtenerPokemonSalvaje: vi.fn(),
      actualizarPokemonUsuario: vi.fn()
    };

    combateServiceMock = {
      calcularDanio: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      declarations: [ZonaGimnasio],
      providers: [
        { provide: PokemonService, useValue: pokemonServiceMock },
        { provide: CombateService, useValue: combateServiceMock }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(ZonaGimnasio);
    component = fixture.componentInstance;
  });

  it('debería inicializarse en fase de exploración', () => {
    expect(component.faseActual).toBe('exploracion');
  });

  it('debería bloquear el inicio de combate si el equipo es insuficiente', () => {
    component.equipoJugador = [{ apodo: 'Pikachu' } as any];
    component.equipoCargado = true;

    component.generarCombate('lider');

    // Vitest usa toBe(true) o toBeTruthy() en lugar de toBeTrue()
    expect(component.mostrarAlerta).toBe(true);
  });
});
