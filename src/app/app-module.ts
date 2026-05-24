import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { Inicio } from './inicio/inicio';
import { Idioma } from './idioma/idioma';
import { RouterModule } from '@angular/router';
import { LoginAdministrador } from './login-administrador/login-administrador';
import { LoginUsuario } from './login-usuario/login-usuario';
import { CrearCuentaUsuario } from './crearcuenta-usuario/crearcuenta-usuario';
import { MapaPrincipal } from './mapa-principal/mapa-principal';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { AdminPokemon } from './admin-pokemon/admin-pokemon';
import { AdminAtaques } from './admin-ataques/admin-ataques';
import { AdminObjetos } from './admin-objetos/admin-objetos';
import { AdminEntrenadores } from './admin-entrenadores/admin-entrenadores';

import { Pokemon } from './pokemon/pokemon';
import { CentroPokemon } from './centro-pokemon/centro-pokemon';
import { ProfesorOakPresentacion } from './profesor-oak-presentacion/profesor-oak-presentacion';
import { CajaDialogo } from './caja-dialogo/caja-dialogo';
import { ZonaCaptura } from './zona-captura/zona-captura';
import { ZonaGimnasio } from './zona-gimnasio/zona-gimnasio';
import { PokemonDetalle } from './pokemon-detalle/pokemon-detalle';
import { Tienda } from './tienda/tienda';
import { AdminPokemonDetalle } from './admin-pokemon-detalle/admin-pokemon-detalle';

@NgModule({
  declarations: [
    App,
    Inicio,
    Idioma,
    LoginAdministrador,
    LoginUsuario,
    CrearCuentaUsuario,
    MapaPrincipal,
    AdminPokemon,
    AdminAtaques,
    AdminObjetos,
    AdminEntrenadores,
    CajaDialogo,
    ProfesorOakPresentacion,
    Pokemon,
    CentroPokemon,
    ZonaCaptura,
    ZonaGimnasio,
    PokemonDetalle,
    Tienda,
    AdminPokemonDetalle,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    RouterModule,
    FormsModule,
    HttpClientModule
  ],
  providers: [provideBrowserGlobalErrorListeners()],
  bootstrap: [App],
})

/**
 * Módulo principal de la aplicación.
 * Se encarga de declarar los componentes,
 * importar módulos y configurar el inicio
 * del sistema.
 */
export class AppModule {}
