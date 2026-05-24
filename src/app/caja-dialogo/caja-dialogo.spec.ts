import '@angular/compiler';
import { render, screen } from '@testing-library/angular';
import { describe, it, expect } from 'vitest';
import { CajaDialogo } from './caja-dialogo';

describe('CajaDialogo', () => {
  it('debe renderizar correctamente y mostrar el contenido proyectado', async () => {
    await render('<app-caja-dialogo><p>Mensaje de prueba</p></app-caja-dialogo>', {
      declarations: [CajaDialogo]
    });

    expect(screen.getByText(/Mensaje de prueba/i)).toBeTruthy();
  });
});
