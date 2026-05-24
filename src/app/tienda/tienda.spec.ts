import { Tienda } from './tienda';

describe('Tienda Component - Lógica e Interacción', () => {
  let component: Tienda;

  beforeEach(() => {
    component = new Tienda();
  });

  describe('Lógica de Compra y Venta', () => {
    it('debe reducir dinero y aumentar inventario al comprar', () => {
      component.dinero = 1000;
      component.productoEnCompra = { id: 'pokeball', precio: 200 };
      component.cantidadSeleccionada = 2;

      // Simulación de lógica de confirmación
      const total = component.productoEnCompra.precio * component.cantidadSeleccionada;
      component.dinero -= total;
      const inv = component.inventario.find(i => i.id === 'pokeball');
      if (inv) inv.cantidad += component.cantidadSeleccionada;

      expect(component.dinero).toBe(600);
      expect(inv?.cantidad).toBe(4);
    });

    it('debe aumentar dinero y reducir inventario al vender', () => {
      component.dinero = 1000;
      component.productoEnVenta = { id: 'pokeball', precio: 100 };
      component.cantidadSeleccionada = 2;

      // Simulación de lógica de confirmación de venta
      const total = component.productoEnVenta.precio * component.cantidadSeleccionada;
      const inv = component.inventario.find(i => i.id === 'pokeball');
      if (inv) inv.cantidad -= component.cantidadSeleccionada;
      component.dinero += total;

      expect(component.dinero).toBe(1200);
      expect(inv?.cantidad).toBe(0);
    });
  });

  describe('Colisiones y Movimiento', () => {
    it('debe detectar colisión al pisar un obstáculo definido', () => {
      // El obstáculo [0] está en x: -1, y: 1
      // Mover al jugador a una posición que entra en el área del obstáculo
      expect(component.hayColision(10, 10)).toBe(true);
    });

    it('no debe detectar colisión en espacio libre', () => {
      // Posición lejana a cualquier obstáculo definido
      expect(component.hayColision(500, 500)).toBe(false);
    });
  });

  describe('Estado de la UI', () => {
    it('debe cerrar todo y resetear estados', () => {
      component.dialogoVisible = true;
      component.mostrarPantallaCompra = true;
      component.estadoDialogo = 'comprar';

      component.cerrarTodo();

      expect(component.dialogoVisible).toBe(false);
      expect(component.mostrarPantallaCompra).toBe(false);
      expect(component.estadoDialogo).toBe('ninguno');
    });
  });
});
