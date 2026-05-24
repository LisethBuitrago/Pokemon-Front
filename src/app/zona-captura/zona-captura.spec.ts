import { TestBed, ComponentFixture } from '@angular/core/testing';
import { ZonaCaptura } from './zona-captura'; // Asegúrate que esta ruta sea correcta
import { UsuarioService } from '../services/usuario.service';
import { JuegoService } from '../services/juego.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';

class UsuarioServiceMock {
  actualizarGenero(genero: string) {
    return of({});
  }
}

describe('ZonaCaptura', () => {
  let comp: ZonaCaptura;
  let fixture: ComponentFixture<ZonaCaptura>;
  let juegoService: JuegoService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      declarations: [ZonaCaptura],
      providers: [
        { provide: UsuarioService, useClass: UsuarioServiceMock },
        JuegoService
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ZonaCaptura);
    comp = fixture.componentInstance;
    juegoService = TestBed.inject(JuegoService);
  });

  it('debe actualizar el género correctamente', () => {
    (comp as any).actualizarGenero('hombre');

    fixture.detectChanges();

    expect(juegoService.generoSeleccionado).toBe('hombre');
  });
});
