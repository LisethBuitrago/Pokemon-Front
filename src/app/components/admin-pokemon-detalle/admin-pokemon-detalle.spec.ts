import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminPokemonDetalle } from './admin-pokemon-detalle';

describe('AdminPokemonDetalle', () => {
  let component: AdminPokemonDetalle;
  let fixture: ComponentFixture<AdminPokemonDetalle>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AdminPokemonDetalle],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminPokemonDetalle);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
