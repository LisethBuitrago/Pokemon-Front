import { render, screen, fireEvent } from '@testing-library/angular';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Idioma } from './idioma';
import { Router } from '@angular/router';

describe('Idioma', () => {
  let mockRouter: any;

  beforeEach(() => {
    mockRouter = { navigate: vi.fn() };

    vi.stubGlobal('Audio', vi.fn().mockImplementation(() => ({
      play: vi.fn().mockResolvedValue(undefined),
      pause: vi.fn()
    })));

    vi.useFakeTimers();
  });

  it('debe navegar al login después de 800ms al hacer clic', async () => {
    await render(Idioma, {
      providers: [
        { provide: Router, useValue: mockRouter }
      ]
    });

    const boton = screen.getByText(/ENTRA PARA CONTINUAR LA AVENTURA/i);
    fireEvent.click(boton);

    expect(mockRouter.navigate).not.toHaveBeenCalled();

    vi.advanceTimersByTime(800);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/login-usuario']);
  });
});
