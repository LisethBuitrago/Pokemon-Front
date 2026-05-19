import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ZonaCaptura } from './zona-captura';

describe('ZonaCaptura', () => {
  let component: ZonaCaptura;
  let fixture: ComponentFixture<ZonaCaptura>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ZonaCaptura],
    }).compileComponents();

    fixture = TestBed.createComponent(ZonaCaptura);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
