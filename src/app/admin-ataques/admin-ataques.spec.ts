import '@angular/compiler';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { AdminAtaques } from './admin-ataques';
import { AtaqueService } from '../services/ataque.service';
import { Router } from '@angular/router';

describe('AdminAtaques', () => {
  let component: AdminAtaques;
  let fixture: ComponentFixture<AdminAtaques>;
  let mockAtaqueService: any;
  let mockRouter: any;

  beforeEach(async () => {
    // 1. Mock de los servicios
    mockAtaqueService = {
      getAtaquesAdmin: vi.fn().mockReturnValue(of({
        body: [
          { id: 1, nombre: 'IMPACTRUENO', poderModificado: 40 },
          { id: 2, nombre: 'ASCUAS', poderModificado: 40 }
        ]
      }))
    };
    mockRouter = { navigate: vi.fn() };

    // 2. Configuración del TestBed
    await TestBed.configureTestingModule({
      declarations: [AdminAtaques],
      imports: [FormsModule],
      providers: [
        { provide: AtaqueService, useValue: mockAtaqueService },
        { provide: Router, useValue: mockRouter }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AdminAtaques);
    component = fixture.componentInstance;

    // Ejecuta el ciclo de vida ngOnInit
    fixture.detectChanges();
  });

  it('debe crear el componente', () => {
    expect(component).toBeTruthy();
  });

  it('debe cargar la lista de ataques al inicializar', () => {
    expect(mockAtaqueService.getAtaquesAdmin).toHaveBeenCalled();
    expect(component.listaAtaques.length).toBe(2);
    expect(component.listaAtaques[0].nombre).toBe('IMPACTRUENO');
  });

  it('debe filtrar correctamente mediante el getter listaFiltrada', () => {
    component.textoBusqueda = 'ASCUAS';
    const resultados = component.listaFiltrada;
    expect(resultados.length).toBe(1);
    expect(resultados[0].nombre).toBe('ASCUAS');
  });

  it('debe actualizar ataqueSeleccionado al llamar seleccionarAtaque', () => {
    component.seleccionarAtaque(5);
    expect(component.ataqueSeleccionado).toBe(5);
  });

  it('debe navegar al login al cerrar sesión', () => {
    const spy = vi.spyOn(localStorage, 'removeItem');
    component.cerrarSesion();

    expect(spy).toHaveBeenCalledWith('admin_token');
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/login-administrador']);
  });
});
