import { render, screen, fireEvent } from '@testing-library/angular';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { Inicio } from './inicio';
import { Router } from '@angular/router';

describe('Inicio', () => {
  let mockRouter: any;

  beforeEach(() => {
    mockRouter = { navigate: vi.fn() };

    vi.stubGlobal('Audio', vi.fn().mockImplementation(() => ({
      play: vi.fn().mockResolvedValue(undefined),
      pause: vi.fn(),
      load: vi.fn(),
      currentTime: 0
    })));

    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('debe navegar a /idioma al presionar START', async () => {
    await render(Inicio, {
      providers: [{ provide: Router, useValue: mockRouter }]
    });

    const btnStart = screen.getByText(/PRESS START/i);
    fireEvent.click(btnStart);

    vi.advanceTimersByTime(800);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/idioma']);
  });

  it('debe navegar a /login-administrador al activar el easterEgg', async () => {
    await render(Inicio, {
      providers: [{ provide: Router, useValue: mockRouter }]
    });

    const btnSecreto = screen.getByRole('button', { name: /Extra 1/i });
    fireEvent.click(btnSecreto);

    vi.advanceTimersByTime(800);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/login-administrador']);
  });
});
