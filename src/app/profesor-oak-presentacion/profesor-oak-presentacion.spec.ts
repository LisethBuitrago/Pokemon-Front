import { render, screen } from '@testing-library/angular';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ProfesorOakPresentacion } from './profesor-oak-presentacion';
import { JuegoService } from '../services/juego.service';
import { UsuarioService } from '../services/usuario.service';
import { PokemonService } from '../services/pokemon.service';
import { Router } from '@angular/router';
import { of } from 'rxjs';

describe('ProfesorOakPresentacion', () => {
  let mockUsuarioService: any;
  let mockPokemonService: any;
  let mockRouter: any;

  beforeEach(() => {
    mockUsuarioService = { actualizarGenero: vi.fn().mockReturnValue(of('OK')) };
    mockPokemonService = { elegirStarter: vi.fn().mockReturnValue(of('OK')) };
    mockRouter = { navigate: vi.fn() };

    vi.stubGlobal('Audio', vi.fn().mockImplementation(() => ({
      play: vi.fn().mockResolvedValue(undefined),
      pause: vi.fn(),
      load: vi.fn(),
      currentTime: 0
    })));
  });

  it('debe actualizar el genero y guardar en el servicio', async () => {
    const { fixture } = await render(ProfesorOakPresentacion, {
      providers: [
        { provide: UsuarioService, useValue: mockUsuarioService },
        { provide: PokemonService, useValue: mockPokemonService },
        { provide: Router, useValue: mockRouter }
      ]
    });

    const comp = fixture.componentInstance;
    comp.elegirPersonaje('hombre');

    // Obtenemos el servicio desde el inyector del componente para evitar errores de privacidad
    const juegoService = fixture.debugElement.injector.get(JuegoService);

    expect(mockUsuarioService.actualizarGenero).toHaveBeenCalledWith('hombre');
    expect(juegoService.generoSeleccionado).toBe('hombre');
  });
});
