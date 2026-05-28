import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

/**
 * Guard que protege rutas exclusivas para usuarios autenticados.
 *
 * Verifica que exista un token de sesión válido en localStorage.
 * Si no existe, redirige al login de usuario.
 *
 * Rutas protegidas:
 * - mapa-principal, pokemon, centro-pokemon,
 *   zona-captura, zona-gimnasio, pokemon-detalle,
 *   tienda, caja-dialogo, profesor-oak-presentacion
 */
export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  const token = localStorage.getItem('token');

  if (token) {
    return true;
  }

  router.navigate(['/login-usuario']);
  return false;
};
