import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { Idioma } from './idioma/idioma';
import { Inicio } from './inicio/inicio';
import { LoginAdministrador } from './login-administrador/login-administrador';
import { LoginUsuario } from './login-usuario/login-usuario';
import { MapaPrincipal } from './mapa-principal/mapa-principal';
import { AdminObjetos } from './admin-objetos/admin-objetos';
import { AdminAtaques } from './admin-ataques/admin-ataques';
import { AdminEntrenadores } from './admin-entrenadores/admin-entrenadores';
import { AdminPokemon } from './admin-pokemon/admin-pokemon';
import { CrearCuentaUsuario } from './crearcuenta-usuario/crearcuenta-usuario';
import { CajaDialogo } from './caja-dialogo/caja-dialogo';
import { ProfesorOakPresentacion } from './profesor-oak-presentacion/profesor-oak-presentacion';
import { Pokemon } from './pokemon/pokemon';
import { CentroPokemon } from './centro-pokemon/centro-pokemon';
import { ZonaCaptura } from './zona-captura/zona-captura';
import { ZonaGimnasio } from './zona-gimnasio/zona-gimnasio';
import { PokemonDetalle } from './pokemon-detalle/pokemon-detalle';
import { Tienda } from './tienda/tienda';

import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';

const routes: Routes = [

  { path: '',                     component: Inicio },
  { path: 'inicio',               component: Inicio },
  { path: 'idioma',               component: Idioma },
  { path: 'login-usuario',        component: LoginUsuario },
  { path: 'login-administrador',  component: LoginAdministrador },
  { path: 'crearcuenta-usuario',  component: CrearCuentaUsuario },

  {
    path: 'mapa-principal',
    component: MapaPrincipal,
    canActivate: [authGuard]
  },
  {
    path: 'profesor-oak-presentacion',
    component: ProfesorOakPresentacion,
    canActivate: [authGuard]
  },
  {
    path: 'caja-dialogo',
    component: CajaDialogo,
    canActivate: [authGuard]
  },
  {
    path: 'pokemon',
    component: Pokemon,
    canActivate: [authGuard]
  },
  {
    path: 'pokemon-detalle',
    component: PokemonDetalle,
    canActivate: [authGuard]
  },
  {
    path: 'centro-pokemon',
    component: CentroPokemon,
    canActivate: [authGuard]
  },
  {
    path: 'zona-captura',
    component: ZonaCaptura,
    canActivate: [authGuard]
  },
  {
    path: 'zona-gimnasio',
    component: ZonaGimnasio,
    canActivate: [authGuard]
  },
  {
    path: 'tienda',
    component: Tienda,
    canActivate: [authGuard]
  },

  {
    path: 'admin-pokemon',
    component: AdminPokemon,
    canActivate: [adminGuard]
  },
  {
    path: 'admin-entrenadores',
    component: AdminEntrenadores,
    canActivate: [adminGuard]
  },
  {
    path: 'admin-ataques',
    component: AdminAtaques,
    canActivate: [adminGuard]
  },
  {
    path: 'admin-objetos',
    component: AdminObjetos,
    canActivate: [adminGuard]
  },

  { path: '**', redirectTo: '' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})

/**
 * Módulo encargado de gestionar las rutas
 * y navegación entre componentes de la aplicación.
 *
 * Protección de rutas:
 * - authGuard  → requiere sesión de usuario (token en localStorage)
 * - adminGuard → requiere sesión de administrador (admin_token en localStorage)
 */
export class AppRoutingModule { }
