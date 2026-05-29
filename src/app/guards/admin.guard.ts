import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

/**
 * Guard que protege rutas exclusivas para administradores.
 *
 * Verifica que exista un token de sesión de administrador
 * válido en localStorage.
 * Si no existe, redirige al login de administrador.
 *
 * Rutas protegidas:
 * - admin-pokemon, admin-entrenadores,
 *   admin-ataques, admin-objetos
 */
export const adminGuard: CanActivateFn = () => {
  const router = inject(Router);
  const adminToken = localStorage.getItem('admin_token');

  if (adminToken) {
    return true;
  }

  router.navigate(['/login-administrador']);
  return false;
};
