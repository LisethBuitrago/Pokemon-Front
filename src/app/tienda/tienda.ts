import { Component, HostListener, inject, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { JuegoService } from '../services/juego.service';

/**
 * Componente encargado de gestionar la tienda del juego.
 * Permite la interacción con el dependiente, compra y venta
 * de objetos, movimiento del personaje y navegación del mapa.
 */
@Component({
  selector: 'app-tienda',
  standalone: false,
  templateUrl: './tienda.html',
  styleUrl: './tienda.css'
})
export class Tienda implements OnInit, OnDestroy {
  private router = inject(Router);
  private juegoService = inject(JuegoService);

  private musicaTienda = new Audio();

  imgTienda = 'tienda.png';
  spritePersonajeMujer = "https://res.cloudinary.com/dqmacbgi6/image/upload/f_auto,q_auto/green_manga_by_miused_dfz6h8l_ntt5ih";
  spritePersonajeHombre = "https://res.cloudinary.com/dqmacbgi6/image/upload/f_auto,q_auto/overworld_sprite_template_for_pokemon_games_by_cynthiacelestic_d8h0v36_cpg5j4";
  spriteActual = '';
  posicionFondo = '0px 0px';
  transicionActiva = false;

  estadoDialogo: string = 'ninguno';

  dialogoVisible = false;
  textoDialogoActual = '';

  mostrarMenuPrincipal = false;
  opcionMenuPrincipalIndex = 0;
  opcionesMenuPrincipal = [
    { id: 'comprar', texto: 'COMPRAR' },
    { id: 'vender',  texto: 'VENDER'  },
    { id: 'salir',   texto: 'SALIR'   }
  ];

  mostrarPantallaCompra = false;
  dinero = 3000;

  productos = [
    { id: 'pokeball',    nombre: 'POKÉ BALL',    precio: 200,  descripcion: 'Sirve para atrapar POKéMON salvajes. Parece una cápsula.' },
    { id: 'superbola',   nombre: 'SUPERBOLA',    precio: 600,  descripcion: 'Una Poké Ball de mayor rendimiento que la Poké Ball normal.' },
    { id: 'ultrabola',   nombre: 'ULTRABOLA',    precio: 1200, descripcion: 'Una Poké Ball con el mayor nivel de rendimiento de todas.' },
    { id: 'antidoto',    nombre: 'ANTÍDOTO',     precio: 100,  descripcion: 'Cura el envenenamiento de un POKéMON.' },
    { id: 'antiquemar',  nombre: 'ANTIQUEMAR',   precio: 250,  descripcion: 'Cura la quemadura de un POKéMON.' },
    { id: 'antihielo',   nombre: 'ANTIHIELO',    precio: 250,  descripcion: 'Descongela a un POKéMON congelado.' },
    { id: 'antiparaliz', nombre: 'ANTIPARALIZ',  precio: 200,  descripcion: 'Cura la parálisis de un POKéMON.' },
    { id: 'despertar',   nombre: 'DESPERTAR',    precio: 250,  descripcion: 'Despierta a un POKéMON dormido.' },
    { id: 'curatotal',   nombre: 'CURA TOTAL',   precio: 600,  descripcion: 'Cura todos los problemas de estado de un POKéMON.' },
    { id: 'superpocion', nombre: 'SUPERPOCIÓN',  precio: 700,  descripcion: 'Recupera 50 PS de un POKéMON.' },
    { id: 'repelente',   nombre: 'REPELENTE',    precio: 300,  descripcion: 'Repele POKéMON salvajes débiles durante 100 pasos.' },
    { id: 'revivir',     nombre: 'REVIVIR',      precio: 1500, descripcion: 'Revive a un POKéMON debilitado con la mitad de sus PS.' },
  ];

  productoSeleccionadoIndex = 0;
  scrollOffset = 0;
  maxVisibles = 12;

  mostrarPanelCantidad = false;
  cantidadSeleccionada = 1;
  readonly MAX_CANTIDAD = 50;
  productoEnCompra: any = null;

  mostrarPanelSiNo = false;
  siNoIndex = 0;

  inventario: { id: string; cantidad: number }[] = [
    { id: 'pokeball',    cantidad: 2 },
    { id: 'superbola',   cantidad: 2 },
    { id: 'ultrabola',   cantidad: 2 },
    { id: 'antidoto',    cantidad: 2 },
    { id: 'antiquemar',  cantidad: 2 },
    { id: 'antihielo',   cantidad: 2 },
    { id: 'antiparaliz', cantidad: 2 },
    { id: 'despertar',   cantidad: 2 },
    { id: 'curatotal',   cantidad: 2 },
    { id: 'superpocion', cantidad: 2 },
    { id: 'repelente',   cantidad: 2 },
    { id: 'revivir',     cantidad: 2 },
  ];

  mostrarPantallaVenta = false;
  productoVentaSeleccionadoIndex = 0;
  scrollOffsetVenta = 0;
  readonly maxVisiblesVenta = 12;
  productoEnVenta: any = null;

  get itemsVendibles() {
    return this.inventario
      .filter(inv => inv.cantidad > 0)
      .map(inv => {
        const prod = this.productos.find(p => p.id === inv.id)!;
        return { ...prod, cantidadPoseida: inv.cantidad };
      });
  }

  get itemsVentaVisibles() {
    return this.itemsVendibles.slice(this.scrollOffsetVenta, this.scrollOffsetVenta + this.maxVisiblesVenta);
  }

  get mostrarScrollAbajoVenta(): boolean {
    return this.scrollOffsetVenta + this.maxVisiblesVenta < this.itemsVendibles.length;
  }

  get mostrarScrollArribaVenta(): boolean {
    return this.scrollOffsetVenta > 0;
  }

  get itemVentaActual() {
    if (this.productoVentaSeleccionadoIndex >= this.itemsVentaVisibles.length) return null;
    return this.itemsVentaVisibles[this.productoVentaSeleccionadoIndex];
  }

  getCantidadInventario(id: string): number {
    return this.inventario.find(i => i.id === id)?.cantidad ?? 0;
  }

  get productosVisibles() {
    return this.productos.slice(this.scrollOffset, this.scrollOffset + this.maxVisibles);
  }

  get mostrarScrollAbajo(): boolean {
    return this.scrollOffset + this.maxVisibles < this.productos.length;
  }

  get mostrarScrollArriba(): boolean {
    return this.scrollOffset > 0;
  }

  get productoActual() {
    if (this.productoSeleccionadoIndex >= this.productosVisibles.length) return null;
    return this.productosVisibles[this.productoSeleccionadoIndex];
  }

  get productoGlobalIndex(): number {
    return this.scrollOffset + this.productoSeleccionadoIndex;
  }

  anchoMapa: number = 639;
  altoMapa: number = 438;
  anchoVista: number = 639;
  altoVista: number = 438;

  pX: number = 202;
  pY: number = 330;

  camaraX: number = 0;
  camaraY: number = 0;
  spriteX: number = 0;
  spriteY: number = 0;

  anchoFrame: number = 32;
  altoFrame: number = 48;
  frameX: number = 0;
  frameY: number = 3;

  obstaculos = [
    { x:   -1, y:    1, ancho:  218, alto:  206 },
    { x:  166, y:   -1, ancho:  445, alto:   99 },
    { x:  577, y:  163, ancho:   38, alto:  203 },
    { x:  424, y:  159, ancho:  100, alto:  203 },
    { x:   66, y:  311, ancho:   96, alto:   49 },
    { x:  271, y:  310, ancho:   91, alto:   46 },
    { x:   66, y:  233, ancho:   97, alto:   48 },
    { x:  269, y:  231, ancho:  100, alto:   43 },
    { x:  388, y:  230, ancho:   34, alto:   79 },
    { x:  318, y:  189, ancho:   49, alto:   55 },
    { x:   -1, y:  207, ancho:   33, alto:  223 },
    { x:   33, y:  392, ancho:  139, alto:   39 },
    { x:  270, y:  389, ancho:  357, alto:   42 },
    { x:  590, y:   11, ancho:   40, alto:  380 },
  ];

  zonaSalida      = { x: 174, y: 387, ancho:  88, alto: 25 };
  zonaDependiente = { x: 153, y:   2, ancho:  82, alto: 160 };

  yaSaludoDependiente = false;

  intervaloMovimiento: any;
  direccionActual: string = '';


  /**
   * Inicializa el componente, configura el sprite del personaje,
   * posición inicial y reproduce la música de la tienda.
   */
  ngOnInit() {
    const generoGuardado = this.juegoService.generoSeleccionado || localStorage.getItem('generoUsuario') || 'hombre';

    this.spriteActual =
      generoGuardado === 'mujer'
        ? this.spritePersonajeMujer
        : this.spritePersonajeHombre;

    this.musicaTienda.src = 'tienda.mp3';
    this.musicaTienda.loop = true;
    this.musicaTienda.volume = 0.1;
    this.musicaTienda.load();
    this.musicaTienda.play().catch(error => console.log('Esperando interacción:', error));

    this.actualizarPosicion();
    this.actualizarSprite();
  }
  /**
   * Libera recursos y detiene la música al destruir el componente.
   */
  ngOnDestroy() {
    this.detenerMovimiento();
    this.musicaTienda.pause();
    this.musicaTienda.currentTime = 0;
  }
  /**
   * Captura los eventos del teclado y procesa
   * las acciones correspondientes.
   *
   * @param event Evento generado por el teclado.
   */
  @HostListener('window:keydown', ['$event'])
  manejarTeclado(event: KeyboardEvent) {
    const tecla = event.key.toLowerCase();

    if (this.mostrarPanelSiNo) {
      event.preventDefault();
      if (tecla === 'w' || tecla === 'arrowup' || tecla === 's' || tecla === 'arrowdown')
        this.moverCursorSiNo(1);
      if (tecla === 'enter' || tecla === 'e')
        this.elegirSiNo(this.siNoIndex === 0 ? 'si' : 'no');
      return;
    }

    if (this.mostrarPanelCantidad) {
      event.preventDefault();
      if (tecla === 'd' || tecla === 'arrowright')  this.cambiarCantidad(1);
      if (tecla === 'a' || tecla === 'arrowleft')   this.cambiarCantidad(-1);
      if (tecla === 'enter' || tecla === 'e')       this.confirmarCantidad();
      if (tecla === 'escape' || tecla === 'b')      this.cancelarCantidad();
      return;
    }

    if (this.mostrarPantallaVenta) {
      event.preventDefault();
      if (tecla === 'w' || tecla === 'arrowup')    this.moverCursorVenta(-1);
      if (tecla === 's' || tecla === 'arrowdown')  this.moverCursorVenta(1);
      if (tecla === 'enter' || tecla === 'e')      this.confirmarVenta();
      if (tecla === 'escape' || tecla === 'b')     this.cerrarVenta();
      return;
    }

    if (this.mostrarPantallaCompra) {
      event.preventDefault();
      if (tecla === 'w' || tecla === 'arrowup')    this.moverCursorCompra(-1);
      if (tecla === 's' || tecla === 'arrowdown')  this.moverCursorCompra(1);
      if (tecla === 'enter' || tecla === 'e')       this.confirmarCompra();
      if (tecla === 'escape' || tecla === 'b')      this.cerrarCompra();
      return;
    }

    if (this.mostrarMenuPrincipal) {
      event.preventDefault();
      if (tecla === 'w' || tecla === 'arrowup')
        this.opcionMenuPrincipalIndex = (this.opcionMenuPrincipalIndex + this.opcionesMenuPrincipal.length - 1) % this.opcionesMenuPrincipal.length;
      if (tecla === 's' || tecla === 'arrowdown')
        this.opcionMenuPrincipalIndex = (this.opcionMenuPrincipalIndex + 1) % this.opcionesMenuPrincipal.length;
      if (tecla === 'enter' || tecla === 'e')
        this.elegirMenuPrincipal(this.opcionesMenuPrincipal[this.opcionMenuPrincipalIndex].id);
      return;
    }

    if (this.dialogoVisible) {
      if (tecla === 'enter' || tecla === 'e' || tecla === ' ') {
        if (this.estadoDialogo === 'saludo') {
          this.siguienteMensajeSaludo();
        } else {
          this.clickDialogo();
        }
      }
      return;
    }

    if (this.transicionActiva) return;

    if (['w', 'a', 's', 'd', 'arrowup', 'arrowleft', 'arrowdown', 'arrowright'].includes(tecla)) {
      let dir = 's';
      if (tecla === 'w' || tecla === 'arrowup')    dir = 'w';
      if (tecla === 'a' || tecla === 'arrowleft')  dir = 'a';
      if (tecla === 's' || tecla === 'arrowdown')  dir = 's';
      if (tecla === 'd' || tecla === 'arrowright') dir = 'd';
      this.iniciarMovimientoCelular(dir);
    }
  }
  /**
   * Detecta cuando una tecla deja de presionarse.
   *
   * @param event Evento generado por el teclado.
   */
  @HostListener('window:keyup', ['$event'])
  soltarTecla(event: KeyboardEvent) {
    this.detenerMovimientoCelular();
  }

  /**
   * Inicia la conversación con el dependiente.
   */
  iniciarConversacionDependiente() {
    this.estadoDialogo = 'saludo';
    this.dialogoVisible = true;
    this.textoDialogoActual = '¡Hola! ¿Puedo ayudarte en algo?';
    this.mostrarMenuPrincipal = false;
    this.detenerMovimiento();
  }
  /**
   * Muestra el siguiente mensaje del saludo.
   */
  siguienteMensajeSaludo() {
    this.dialogoVisible = false;
    this.mostrarMenuPrincipal = true;
    this.opcionMenuPrincipalIndex = 0;
    this.estadoDialogo = 'menu_principal';
  }
  /**
   * Procesa la opción seleccionada del menú principal.
   *
   * @param opcion Opción seleccionada.
   */
  elegirMenuPrincipal(opcion: string) {
    if (opcion === 'comprar') {
      this.mostrarMenuPrincipal = false;
      this.abrirCompra();
    } else if (opcion === 'vender') {
      this.mostrarMenuPrincipal = false;
      this.abrirVenta();
    } else if (opcion === 'salir') {
      this.cerrarTodo();
    }
  }
  /**
   * Gestiona el comportamiento de los diálogos activos.
   */
  clickDialogo() {
    if (this.estadoDialogo === 'confirmar_total') {
      this.textoDialogoActual = '¡Aquí tienes! Muchas gracias por tu compra.';
      this.estadoDialogo = 'fin_compra';
    } else if (this.estadoDialogo === 'fin_compra') {
      this.cerrarTodo();
    } else if (this.estadoDialogo === 'fin_venta') {
      this.cerrarTodo();
    } else if (this.estadoDialogo === 'sin_items_venta') {
      this.dialogoVisible = false;
      this.mostrarMenuPrincipal = true;
      this.estadoDialogo = 'menu_principal';
    } else if (this.estadoDialogo === 'cantidad_insuficiente_venta') {
      this.mostrarPanelCantidad = true;
      this.estadoDialogo = 'seleccion_cantidad_venta';
    }
  }

  /**
   * Abre la pantalla de compra.
   */
  abrirCompra() {
    this.mostrarPantallaCompra = true;
    this.productoSeleccionadoIndex = 0;
    this.scrollOffset = 0;
    this.estadoDialogo = 'comprar';
  }
  /**
   * Cierra la pantalla de compra.
   */
  cerrarCompra() {
    this.mostrarPantallaCompra = false;
    this.mostrarMenuPrincipal = true;
    this.estadoDialogo = 'menu_principal';
  }
  /**
   * Mueve el cursor de selección en compra.
   *
   * @param delta Desplazamiento del cursor.
   */
  moverCursorCompra(delta: number) {
    const totalOpciones = this.productosVisibles.length + 1;
    let nuevo = this.productoSeleccionadoIndex + delta;

    if (nuevo < 0) {
      if (this.scrollOffset > 0) {
        this.scrollOffset--;
        this.productoSeleccionadoIndex = 0;
      }
      return;
    }

    if (nuevo >= totalOpciones) return;

    const esUltimoProductoVisible = nuevo === this.productosVisibles.length - 1;
    const hayMasAbajo = this.scrollOffset + this.maxVisibles < this.productos.length;

    if (delta > 0 && esUltimoProductoVisible && hayMasAbajo) {
      this.scrollOffset++;
      this.productoSeleccionadoIndex = nuevo;
      return;
    }

    this.productoSeleccionadoIndex = nuevo;
  }
  /**
   * Confirma la compra del producto seleccionado.
   */
  confirmarCompra() {
    if (this.productoSeleccionadoIndex >= this.productosVisibles.length) {
      this.cerrarCompra();
      return;
    }

    const prod = this.productoActual;
    if (!prod) { this.cerrarCompra(); return; }

    this.productoEnCompra = prod;
    this.cantidadSeleccionada = 1;
    this.mostrarPantallaCompra = false;
    this.mostrarPanelCantidad = true;
    this.dialogoVisible = true;
    this.textoDialogoActual = `${prod.nombre}. ¡Buena elección! ¿Cuántas unidades quieres?`;
    this.estadoDialogo = 'seleccion_cantidad';
  }
  /**
   * Modifica la cantidad seleccionada.
   *
   * @param delta Variación de cantidad.
   */
  cambiarCantidad(delta: number) {
    this.cantidadSeleccionada = Math.max(1, Math.min(this.MAX_CANTIDAD, this.cantidadSeleccionada + delta));
  }
  /**
   * Confirma la cantidad seleccionada.
   */
  confirmarCantidad() {
    if (this.estadoDialogo === 'seleccion_cantidad_venta') {
      const item = this.productoEnVenta;
      if (!item) return;
      const cantDisponible = this.inventario.find(i => i.id === item.id)?.cantidad ?? 0;
      const total = item.precio * this.cantidadSeleccionada;
      this.mostrarPanelCantidad = false;

      if (this.cantidadSeleccionada > cantDisponible) {
        this.textoDialogoActual = `Lo siento, solo tienes ${cantDisponible} unidad${cantDisponible !== 1 ? 'es' : ''} de ${item.nombre}.`;
        this.estadoDialogo = 'cantidad_insuficiente_venta';
        return;
      }

      this.textoDialogoActual = `Te pagaré ${total.toLocaleString()}₽ por ${this.cantidadSeleccionada} unidad${this.cantidadSeleccionada !== 1 ? 'es' : ''}. ¿De acuerdo?`;
      this.mostrarPanelSiNo = true;
      this.siNoIndex = 0;
      this.estadoDialogo = 'confirmar_venta_sino';
      return;
    }

    const prod = this.productoEnCompra;
    if (!prod) return;
    const total = prod.precio * this.cantidadSeleccionada;
    this.mostrarPanelCantidad = false;
    if (this.dinero >= total) {
      this.dinero -= total;
      const inv = this.inventario.find(i => i.id === prod.id);
      if (inv) inv.cantidad += this.cantidadSeleccionada;
      this.textoDialogoActual = `¡Excelente elección! Te costará ${total.toLocaleString()}₽ en total.`;
      this.estadoDialogo = 'confirmar_total';
    } else {
      this.textoDialogoActual = 'Lo siento, no tienes suficiente dinero.';
      this.estadoDialogo = 'fin_compra';
    }
  }
  /**
   * Cancela la selección de cantidad.
   */
  cancelarCantidad() {
    this.mostrarPanelCantidad = false;
    this.dialogoVisible = false;
    this.productoEnCompra = null;
    this.productoEnVenta = null;
    if (this.estadoDialogo === 'seleccion_cantidad_venta') {
      this.mostrarPantallaVenta = true;
      this.estadoDialogo = 'vender';
    } else {
      this.mostrarPantallaCompra = true;
      this.estadoDialogo = 'comprar';
    }
  }
  /**
   * Procesa la selección Sí/No.
   *
   * @param opcion Opción seleccionada.
   */
  elegirSiNo(opcion: 'si' | 'no') {
    this.mostrarPanelSiNo = false;
    if (opcion === 'si') {
      const item = this.productoEnVenta;
      if (!item) return;
      const total = item.precio * this.cantidadSeleccionada;
      const inv = this.inventario.find(i => i.id === item.id);
      if (inv) inv.cantidad -= this.cantidadSeleccionada;
      this.dinero += total;
      this.textoDialogoActual = `¡Trato hecho! Aquí tienes ${total.toLocaleString()}₽. ¡Gracias!`;
      this.estadoDialogo = 'fin_venta';
    } else {
      this.dialogoVisible = false;
      this.productoEnVenta = null;
      this.mostrarPantallaVenta = true;
      this.estadoDialogo = 'vender';
    }
  }
  /**
   * Mueve el cursor del panel Sí/No.
   *
   * @param delta Desplazamiento del cursor.
   */
  moverCursorSiNo(delta: number) {
    this.siNoIndex = (this.siNoIndex + delta + 2) % 2;
  }
  /**
   * Abre la pantalla de venta.
   */
  abrirVenta() {
    if (this.itemsVendibles.length === 0) {
      this.dialogoVisible = true;
      this.textoDialogoActual = 'No tienes ningún ítem para vender.';
      this.estadoDialogo = 'sin_items_venta';
      return;
    }
    this.mostrarPantallaVenta = true;
    this.productoVentaSeleccionadoIndex = 0;
    this.scrollOffsetVenta = 0;
    this.estadoDialogo = 'vender';
  }
  /**
   * cierra la pantalla de venta.
   */
  cerrarVenta() {
    this.mostrarPantallaVenta = false;
    this.mostrarMenuPrincipal = true;
    this.estadoDialogo = 'menu_principal';
  }
  /**
   * Mueve el cursor de venta.
   *
   * @param delta Desplazamiento del cursor.
   */
  moverCursorVenta(delta: number) {
    const totalOpciones = this.itemsVentaVisibles.length + 1;
    let nuevo = this.productoVentaSeleccionadoIndex + delta;
    if (nuevo < 0) {
      if (this.scrollOffsetVenta > 0) { this.scrollOffsetVenta--; this.productoVentaSeleccionadoIndex = 0; }
      return;
    }
    if (nuevo >= totalOpciones) return;
    const hayMasAbajo = this.scrollOffsetVenta + this.maxVisiblesVenta < this.itemsVendibles.length;
    if (delta > 0 && nuevo === this.itemsVentaVisibles.length - 1 && hayMasAbajo) {
      this.scrollOffsetVenta++;
      this.productoVentaSeleccionadoIndex = nuevo;
      return;
    }
    this.productoVentaSeleccionadoIndex = nuevo;
  }
  /**
   * Confirma la venta seleccionada.
   */
  confirmarVenta() {
    if (this.productoVentaSeleccionadoIndex >= this.itemsVentaVisibles.length) {
      this.cerrarVenta();
      return;
    }
    const item = this.itemVentaActual;
    if (!item) { this.cerrarVenta(); return; }
    this.productoEnVenta = item;
    this.cantidadSeleccionada = 1;
    this.mostrarPantallaVenta = false;
    this.mostrarPanelCantidad = true;
    this.dialogoVisible = true;
    this.textoDialogoActual = `${item.nombre}. ¿Cuántas unidades quieres vender?`;
    this.estadoDialogo = 'seleccion_cantidad_venta';
  }
  /**
   * Restablece la interfaz y cierra todos los paneles.
   */
  cerrarTodo() {
    this.dialogoVisible = false;
    this.mostrarMenuPrincipal = false;
    this.mostrarPantallaCompra = false;
    this.mostrarPantallaVenta = false;
    this.mostrarPanelCantidad = false;
    this.mostrarPanelSiNo = false;
    this.productoEnCompra = null;
    this.productoEnVenta = null;
    this.estadoDialogo = 'ninguno';
    this.pY += 15;
    this.actualizarPosicion();
  }
  /**
   * Procesa la accion del boton A
   */
  procesarBotonA() {
    if (this.mostrarPanelSiNo) { this.elegirSiNo(this.siNoIndex === 0 ? 'si' : 'no'); return; }
    if (this.mostrarPanelCantidad) { this.confirmarCantidad(); return; }
    if (this.mostrarPantallaVenta) { this.confirmarVenta(); return; }
    if (this.mostrarPantallaCompra) { this.confirmarCompra(); return; }
    if (this.mostrarMenuPrincipal) {
      this.elegirMenuPrincipal(this.opcionesMenuPrincipal[this.opcionMenuPrincipalIndex].id);
      return;
    }
    if (this.dialogoVisible) {
      if (this.estadoDialogo === 'saludo') { this.siguienteMensajeSaludo(); }
      else { this.clickDialogo(); }
      return;
    }
  }
  /**
   * Inicia el movimiento continuo del personaje.
   *
   * @param direccion Dirección del movimiento.
   */
  iniciarMovimientoCelular(direccion: string) {
    if (this.direccionActual === direccion || this.transicionActiva || this.dialogoVisible || this.mostrarMenuPrincipal || this.mostrarPantallaCompra || this.mostrarPantallaVenta) return;
    this.direccionActual = direccion;
    this.moverPersonaje(direccion);
    if (this.intervaloMovimiento) clearInterval(this.intervaloMovimiento);
    this.intervaloMovimiento = setInterval(() => { this.moverPersonaje(direccion); }, 50);
  }
  /**
   * Detiene el movimiento desde controles móviles.
   */
  detenerMovimientoCelular() { this.detenerMovimiento(); }
  /**
   * Detiene el movimiento del personaje.
   */
  detenerMovimiento() {
    this.direccionActual = '';
    if (this.intervaloMovimiento) { clearInterval(this.intervaloMovimiento); this.intervaloMovimiento = null; }
    this.frameX = 0;
    this.actualizarSprite();
  }

  /**
   * Mueve el personaje en una dirección específica.
   *
   * @param direccion Dirección del movimiento.
   */
  moverPersonaje(direccion: string) {
    let futuroX = this.pX;
    let futuroY = this.pY;
    const velocidad = 6;
    if (direccion === 'w') { futuroY -= velocidad; this.frameY = 3; }
    if (direccion === 's') { futuroY += velocidad; this.frameY = 0; }
    if (direccion === 'a') { futuroX -= velocidad; this.frameY = 1; }
    if (direccion === 'd') { futuroX += velocidad; this.frameY = 2; }
    this.frameX = this.frameX === 0 ? 1 : (this.frameX === 1 ? 2 : 0);
    if (!this.hayColision(futuroX, futuroY)) { this.pX = futuroX; this.pY = futuroY; }
    this.actualizarPosicion();
    this.actualizarSprite();
  }
  /**
   * Verifica colisiones con obstáculos.
   *
   * @param futuroX Posición futura en X.
   * @param futuroY Posición futura en Y.
   * @returns Verdadero si existe colisión.
   */
  hayColision(futuroX: number, futuroY: number): boolean {
    const pieX = futuroX + 6; const pieY = futuroY + 30;
    const pieAncho = 20;      const pieAlto = 18;
    for (let obs of this.obstaculos) {
      if (pieX < obs.x + obs.ancho && pieX + pieAncho > obs.x && pieY < obs.y + obs.alto && pieY + pieAlto > obs.y) return true;
    }
    return false;
  }
  /**
   * Actualiza el sprite mostrado.
   */
  actualizarSprite() {
    const posX = -(this.frameX * this.anchoFrame);
    const posY = -(this.frameY * this.altoFrame);
    this.posicionFondo = `${posX}px ${posY}px`;
  }
  /**
   * Actualiza la posicion.
   */
  actualizarPosicion() {
    this.camaraX = Math.max(0, Math.min(this.pX - this.anchoVista / 2, this.anchoMapa - this.anchoVista));
    this.camaraY = Math.max(0, Math.min(this.pY - this.altoVista / 2, this.altoMapa - this.altoVista));
    this.spriteX = this.pX - this.camaraX;
    this.spriteY = this.pY - this.camaraY;
    this.verificarInteracciones();
  }
  /**
   * Verifica las interacciones del personaje.
   */
  verificarInteracciones() {
    if (this.estaPisando(this.pX, this.pY, this.zonaSalida)) {
      if (!this.transicionActiva) {
        this.transicionActiva = true;
        this.detenerMovimiento();
        setTimeout(() => { this.router.navigate(['/mapa-principal']); }, 800);
      }
    } else if (this.estaPisando(this.pX, this.pY, this.zonaDependiente)) {
      if (!this.yaSaludoDependiente && this.estadoDialogo === 'ninguno' && !this.dialogoVisible && !this.mostrarMenuPrincipal && !this.mostrarPantallaCompra) {
        this.yaSaludoDependiente = true;
        this.iniciarConversacionDependiente();
      }
    } else {
      if (this.yaSaludoDependiente && this.estadoDialogo === 'ninguno') {
        this.yaSaludoDependiente = false;
      }
    }
  }
  /**
   * Determina si el personaje está dentro de una zona.
   *
   * @param x Coordenada X.
   * @param y Coordenada Y.
   * @param zona Zona evaluada.
   * @returns Verdadero si existe intersección.
   */
  estaPisando(x: number, y: number, zona: any): boolean {
    const pieX = x + 6; const pieY = y + 30;
    const pieAncho = 20; const pieAlto = 18;
    return (pieX < zona.x + zona.ancho && pieX + pieAncho > zona.x && pieY < zona.y + zona.alto && pieY + pieAlto > zona.y);
  }
}
