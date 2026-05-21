import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PokemonDetalle } from './pokemon-detalle';

describe('PokemonDetalle', () => {
  let component: PokemonDetalle;
  let fixture: ComponentFixture<PokemonDetalle>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PokemonDetalle],
    }).compileComponents();

    fixture = TestBed.createComponent(PokemonDetalle);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
