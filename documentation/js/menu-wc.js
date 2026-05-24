'use strict';

customElements.define('compodoc-menu', class extends HTMLElement {
    constructor() {
        super();
        this.isNormalMode = this.getAttribute('mode') === 'normal';
    }

    connectedCallback() {
        this.render(this.isNormalMode);
    }

    render(isNormalMode) {
        let tp = lithtml.html(`
        <nav>
            <ul class="list">
                <li class="title">
                    <a href="index.html" data-type="index-link">pokemon-front documentation</a>
                </li>

                <li class="divider"></li>
                ${ isNormalMode ? `<div id="book-search-input" role="search"><input type="text" placeholder="Type to search"></div>` : '' }
                <li class="chapter">
                    <a data-type="chapter-link" href="index.html"><span class="icon ion-ios-home"></span>Getting started</a>
                    <ul class="links">
                                <li class="link">
                                    <a href="overview.html" data-type="chapter-link">
                                        <span class="icon ion-ios-keypad"></span>Overview
                                    </a>
                                </li>

                            <li class="link">
                                <a href="index.html" data-type="chapter-link">
                                    <span class="icon ion-ios-paper"></span>
                                        README
                                </a>
                            </li>
                        <li class="link">
                            <a href="license.html"  data-type="chapter-link">
                                <span class="icon ion-ios-paper"></span>LICENSE
                            </a>
                        </li>
                                <li class="link">
                                    <a href="dependencies.html" data-type="chapter-link">
                                        <span class="icon ion-ios-list"></span>Dependencies
                                    </a>
                                </li>
                                <li class="link">
                                    <a href="properties.html" data-type="chapter-link">
                                        <span class="icon ion-ios-apps"></span>Properties
                                    </a>
                                </li>

                    </ul>
                </li>
                    <li class="chapter modules">
                        <a data-type="chapter-link" href="modules.html">
                            <div class="menu-toggler linked" data-bs-toggle="collapse" ${ isNormalMode ?
                                'data-bs-target="#modules-links"' : 'data-bs-target="#xs-modules-links"' }>
                                <span class="icon ion-ios-archive"></span>
                                <span class="link-name">Modules</span>
                                <span class="icon ion-ios-arrow-down"></span>
                            </div>
                        </a>
                        <ul class="links collapse " ${ isNormalMode ? 'id="modules-links"' : 'id="xs-modules-links"' }>
                            <li class="link">
                                <a href="modules/AppModule.html" data-type="entity-link" >AppModule</a>
                                    <li class="chapter inner">
                                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ?
                                            'data-bs-target="#components-links-module-AppModule-13e14391fef13615b62a048ea0823c938b16a4773a8bf9b7676bd9bc962c8a7c00df6fe0994e49f6091765d633277f445f21e8e73d676b975a899744e0b62b99"' : 'data-bs-target="#xs-components-links-module-AppModule-13e14391fef13615b62a048ea0823c938b16a4773a8bf9b7676bd9bc962c8a7c00df6fe0994e49f6091765d633277f445f21e8e73d676b975a899744e0b62b99"' }>
                                            <span class="icon ion-md-cog"></span>
                                            <span>Components</span>
                                            <span class="icon ion-ios-arrow-down"></span>
                                        </div>
                                        <ul class="links collapse" ${ isNormalMode ? 'id="components-links-module-AppModule-13e14391fef13615b62a048ea0823c938b16a4773a8bf9b7676bd9bc962c8a7c00df6fe0994e49f6091765d633277f445f21e8e73d676b975a899744e0b62b99"' :
                                            'id="xs-components-links-module-AppModule-13e14391fef13615b62a048ea0823c938b16a4773a8bf9b7676bd9bc962c8a7c00df6fe0994e49f6091765d633277f445f21e8e73d676b975a899744e0b62b99"' }>
                                            <li class="link">
                                                <a href="components/AdminAtaques.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >AdminAtaques</a>
                                            </li>
                                            <li class="link">
                                                <a href="components/AdminEntrenadores.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >AdminEntrenadores</a>
                                            </li>
                                            <li class="link">
                                                <a href="components/AdminObjetos.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >AdminObjetos</a>
                                            </li>
                                            <li class="link">
                                                <a href="components/AdminPokemon.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >AdminPokemon</a>
                                            </li>
                                            <li class="link">
                                                <a href="components/App.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >App</a>
                                            </li>
                                            <li class="link">
                                                <a href="components/CajaDialogo.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >CajaDialogo</a>
                                            </li>
                                            <li class="link">
                                                <a href="components/CentroPokemon.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >CentroPokemon</a>
                                            </li>
                                            <li class="link">
                                                <a href="components/CrearCuentaUsuario.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >CrearCuentaUsuario</a>
                                            </li>
                                            <li class="link">
                                                <a href="components/Idioma.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >Idioma</a>
                                            </li>
                                            <li class="link">
                                                <a href="components/Inicio.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >Inicio</a>
                                            </li>
                                            <li class="link">
                                                <a href="components/LoginAdministrador.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >LoginAdministrador</a>
                                            </li>
                                            <li class="link">
                                                <a href="components/LoginUsuario.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >LoginUsuario</a>
                                            </li>
                                            <li class="link">
                                                <a href="components/MapaPrincipal.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >MapaPrincipal</a>
                                            </li>
                                            <li class="link">
                                                <a href="components/Pokemon.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >Pokemon</a>
                                            </li>
                                            <li class="link">
                                                <a href="components/PokemonDetalle.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >PokemonDetalle</a>
                                            </li>
                                            <li class="link">
                                                <a href="components/ProfesorOakPresentacion.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >ProfesorOakPresentacion</a>
                                            </li>
                                            <li class="link">
                                                <a href="components/Tienda.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >Tienda</a>
                                            </li>
                                            <li class="link">
                                                <a href="components/ZonaCaptura.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >ZonaCaptura</a>
                                            </li>
                                            <li class="link">
                                                <a href="components/ZonaGimnasio.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >ZonaGimnasio</a>
                                            </li>
                                        </ul>
                                    </li>
                            </li>
                            <li class="link">
                                <a href="modules/AppRoutingModule.html" data-type="entity-link" >AppRoutingModule</a>
                            </li>
                </ul>
                </li>
                    <li class="chapter">
                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#components-links"' :
                            'data-bs-target="#xs-components-links"' }>
                            <span class="icon ion-md-cog"></span>
                            <span>Components</span>
                            <span class="icon ion-ios-arrow-down"></span>
                        </div>
                        <ul class="links collapse " ${ isNormalMode ? 'id="components-links"' : 'id="xs-components-links"' }>
                            <li class="link">
                                <a href="components/AdminPokemonDetalle.html" data-type="entity-link" >AdminPokemonDetalle</a>
                            </li>
                        </ul>
                    </li>
                        <li class="chapter">
                            <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#injectables-links"' :
                                'data-bs-target="#xs-injectables-links"' }>
                                <span class="icon ion-md-arrow-round-down"></span>
                                <span>Injectables</span>
                                <span class="icon ion-ios-arrow-down"></span>
                            </div>
                            <ul class="links collapse " ${ isNormalMode ? 'id="injectables-links"' : 'id="xs-injectables-links"' }>
                                <li class="link">
                                    <a href="injectables/AtaqueService.html" data-type="entity-link" >AtaqueService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/AuthAdminService.html" data-type="entity-link" >AuthAdminService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/AuthService.html" data-type="entity-link" >AuthService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/CapturaService.html" data-type="entity-link" >CapturaService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/CentroPokemonService.html" data-type="entity-link" >CentroPokemonService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/CombateService.html" data-type="entity-link" >CombateService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/InventarioService.html" data-type="entity-link" >InventarioService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/ItemService.html" data-type="entity-link" >ItemService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/JuegoService.html" data-type="entity-link" >JuegoService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/PokemonService.html" data-type="entity-link" >PokemonService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/TiendaService.html" data-type="entity-link" >TiendaService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/UsuarioService.html" data-type="entity-link" >UsuarioService</a>
                                </li>
                            </ul>
                        </li>
                    <li class="chapter">
                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#interfaces-links"' :
                            'data-bs-target="#xs-interfaces-links"' }>
                            <span class="icon ion-md-information-circle-outline"></span>
                            <span>Interfaces</span>
                            <span class="icon ion-ios-arrow-down"></span>
                        </div>
                        <ul class="links collapse " ${ isNormalMode ? ' id="interfaces-links"' : 'id="xs-interfaces-links"' }>
                            <li class="link">
                                <a href="interfaces/AtaqueModel.html" data-type="entity-link" >AtaqueModel</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/AtaquePokemonModel.html" data-type="entity-link" >AtaquePokemonModel</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/CapturaModel.html" data-type="entity-link" >CapturaModel</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/CentroPokemonModel.html" data-type="entity-link" >CentroPokemonModel</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/CombateModel.html" data-type="entity-link" >CombateModel</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/DescripcionModel.html" data-type="entity-link" >DescripcionModel</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/DetalleMovimientoModel.html" data-type="entity-link" >DetalleMovimientoModel</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/EspeciePokemonModel.html" data-type="entity-link" >EspeciePokemonModel</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/EstadisticaPokemonModel.html" data-type="entity-link" >EstadisticaPokemonModel</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/GritoPokemonModel.html" data-type="entity-link" >GritoPokemonModel</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/IdiomaModel.html" data-type="entity-link" >IdiomaModel</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/InformacionAtaqueModel.html" data-type="entity-link" >InformacionAtaqueModel</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/InformacionPokemonModel.html" data-type="entity-link" >InformacionPokemonModel</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/InfoTipoModel.html" data-type="entity-link" >InfoTipoModel</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/InventarioModel.html" data-type="entity-link" >InventarioModel</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/ItemDetalleModel.html" data-type="entity-link" >ItemDetalleModel</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/ItemModel.html" data-type="entity-link" >ItemModel</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/PokemonModel.html" data-type="entity-link" >PokemonModel</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/ReferenciaPokemonModel.html" data-type="entity-link" >ReferenciaPokemonModel</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/RespuestaModel.html" data-type="entity-link" >RespuestaModel</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/SpriteItemModel.html" data-type="entity-link" >SpriteItemModel</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/SpriteModel.html" data-type="entity-link" >SpriteModel</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/TiendaModel.html" data-type="entity-link" >TiendaModel</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/TipoPokemonModel.html" data-type="entity-link" >TipoPokemonModel</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/TraduccionModel.html" data-type="entity-link" >TraduccionModel</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/UsuarioModel.html" data-type="entity-link" >UsuarioModel</a>
                            </li>
                        </ul>
                    </li>
                    <li class="chapter">
                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#miscellaneous-links"'
                            : 'data-bs-target="#xs-miscellaneous-links"' }>
                            <span class="icon ion-ios-cube"></span>
                            <span>Miscellaneous</span>
                            <span class="icon ion-ios-arrow-down"></span>
                        </div>
                        <ul class="links collapse " ${ isNormalMode ? 'id="miscellaneous-links"' : 'id="xs-miscellaneous-links"' }>
                            <li class="link">
                                <a href="miscellaneous/typealiases.html" data-type="entity-link">Type aliases</a>
                            </li>
                        </ul>
                    </li>
                        <li class="chapter">
                            <a data-type="chapter-link" href="routes.html"><span class="icon ion-ios-git-branch"></span>Routes</a>
                        </li>
                    <li class="chapter">
                        <a data-type="chapter-link" href="coverage.html"><span class="icon ion-ios-stats"></span>Documentation coverage</a>
                    </li>
                    <li class="divider"></li>
                    <li class="copyright">
                        Documentation generated using <a href="https://compodoc.app/" target="_blank" rel="noopener noreferrer">
                            <img data-src="images/compodoc-vectorise.png" class="img-responsive" data-type="compodoc-logo">
                        </a>
                    </li>
            </ul>
        </nav>
        `);
        this.innerHTML = tp.strings;
    }
});