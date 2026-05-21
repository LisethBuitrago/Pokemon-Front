import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ZonaGimnasio } from './zona-gimnasio';

describe('ZonaGimnasio', () => {
  let component: ZonaGimnasio;
  let fixture: ComponentFixture<ZonaGimnasio>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ZonaGimnasio],
    }).compileComponents();

    fixture = TestBed.createComponent(ZonaGimnasio);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
