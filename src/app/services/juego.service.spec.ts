import { TestBed } from '@angular/core/testing';
import { JuegoService } from './juego.service';

describe('JuegoService', () => {
  let service: JuegoService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [JuegoService]
    });
    service = TestBed.inject(JuegoService);
  });

  it('debe inicializarse con el valor por defecto "chico"', () => {
    expect(service.generoSeleccionado).toBe('chico');
  });

  it('debe permitir actualizar el generoSeleccionado', () => {
    service.generoSeleccionado = 'chica';
    expect(service.generoSeleccionado).toBe('chica');
  });
});
