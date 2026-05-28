import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { UsuarioService } from '../services/usuario.service';
import { UsuarioModel } from '../models/usuario.model';

type Modo = 'lista' | 'crear' | 'editar';
/**
 * Componente administrador para la gestión de entrenadores (usuarios).
 * Permite listar, crear, editar y eliminar cuentas de usuario,
 * asegurando que los roles de administrador queden excluidos de la vista.
 */
@Component({
  selector: 'app-admin-entrenadores',
  standalone: false,
  templateUrl: './admin-entrenadores.html',
  styleUrl: './admin-entrenadores.css',
})
export class AdminEntrenadores implements OnInit {
  private router = inject(Router);
  private usuarioService = inject(UsuarioService);
  private cdr = inject(ChangeDetectorRef);

  modo: Modo = 'lista';
  mensajeEstado: string = '';
  mensajeError: string = '';
  cargando: boolean = false;

  listaUsuarios: UsuarioModel[] = [];
  usuarioSeleccionadoId: number | null = null;

  form: {
    id?: number;
    nombre: string;
    correo: string;
    contrasenia: string;
    idiomaPreferido: string;
    dinero: number;
    rol: string;
  } = this.formVacio();

  /**
   * Ciclo de vida del componente.
   * Se ejecuta al inicializar la vista y dispara la carga de los usuarios.
   */
  ngOnInit(): void {
    this.cargarUsuarios();
  }

  /**
   * Obtiene la lista de usuarios desde el backend.
   * Filtra la respuesta para excluir a los administradores y actualiza el estado de carga.
   * * @param {boolean} mantenerMensajes - Si es `true`, evita borrar los mensajes de éxito/error actuales.
   */
  cargarUsuarios(mantenerMensajes: boolean = false): void {
    this.cargando = true;

    if (!mantenerMensajes) {
      this.limpiarMensajes();
    }

    const safetyTimer = setTimeout(() => {
      if (this.cargando) {
        this.cargando = false;
        this.cdr.detectChanges();
      }
    }, 2000);

    this.usuarioService.getUsuarios().subscribe({
      next: (res) => {
        clearTimeout(safetyTimer);
        const todos = res.body ?? [];

        this.listaUsuarios = todos.filter(
          (u) =>
            u.rol !== 'ADMINISTRADOR' &&
            u.rol !== 'ROLE_ADMINISTRADOR'
        );
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        clearTimeout(safetyTimer);
        console.error('Error al cargar usuarios:', err);
        this.mensajeError =
          err.status === 403
            ? 'Acceso denegado. Solo administradores pueden ver esta lista.'
            : 'Error al cargar usuarios: ' + (err.error ?? err.message);
        this.cargando = false;
        this.cdr.detectChanges();
      },
    });
  }

  /**
   * Alterna la selección de un usuario en la tabla.
   * Si el usuario ya estaba seleccionado, lo deselecciona.
   * * @param {number} id - El identificador del usuario a seleccionar.
   */
  seleccionarUsuario(id: number): void {
    this.usuarioSeleccionadoId = id === this.usuarioSeleccionadoId ? null : id;
    this.limpiarMensajes();
  }
  /**
   * Getter que retorna el objeto completo del usuario seleccionado actualmente.
   * * @returns {UsuarioModel | undefined} El usuario seleccionado o `undefined` si no hay selección.
   */
  get usuarioSeleccionado(): UsuarioModel | undefined {
    return this.listaUsuarios.find((u) => u.id === this.usuarioSeleccionadoId);
  }
  /**
   * Cambia la vista al modo de creación y limpia el formulario y los mensajes.
   */
  abrirCrear(): void {
    this.form = this.formVacio();
    this.modo = 'crear';
    this.limpiarMensajes();
  }
  /**
   * Envía los datos del formulario al servicio para registrar un nuevo entrenador.
   * Valida los campos requeridos antes de ejecutar la petición HTTP.
   */
  confirmarCrear(): void {
    if (!this.validarForm(true)) return;
    this.cargando = true;

    const nombreGuardado = this.form.nombre;

    this.usuarioService.crearUsuario({ ...this.form }).subscribe({
      next: () => {
        this.cargando = false;
        this.modo = 'lista';
        this.mensajeEstado = `¡Entrenador "${nombreGuardado}" registrado exitosamente!`;
        this.cdr.detectChanges();
        this.cargarUsuarios(true);
      },
      error: (err) => {
        this.mensajeError =
          err.status === 409
            ? 'El correo o nombre ya está en uso.'
            : 'Error al crear usuario: ' + (err.error ?? err.message);
        this.cargando = false;
        this.cdr.detectChanges();
      },
    });
  }
  /**
   * Prepara el formulario para editar un usuario existente.
   * Carga los datos del usuario seleccionado en los campos del formulario y cambia la vista.
   */
  abrirEditar(): void {
    const u = this.usuarioSeleccionado;
    if (!u) { this.mensajeError = 'Selecciona un entrenador primero.'; return; }
    this.form = {
      id: u.id,
      nombre: u.nombre,
      correo: u.correo,
      contrasenia: '',
      idiomaPreferido: u.idiomaPreferido ?? 'ES',
      dinero: u.dinero ?? 0,
      rol: u.rol ?? 'USUARIO',
    };
    this.modo = 'editar';
    this.limpiarMensajes();
  }
  /**
   * Envía los datos del formulario al servicio para actualizar la información del entrenador.
   * Requiere que el formulario sea válido y que exista un ID de usuario.
   */
  confirmarEditar(): void {
    if (!this.form.id) return;
    if (!this.validarForm(false)) return;
    this.cargando = true;

    const payload: UsuarioModel & { contrasenia?: string } = {
      id: this.form.id,
      nombre: this.form.nombre,
      correo: this.form.correo,
      contrasenia: this.form.contrasenia,
      idiomaPreferido: this.form.idiomaPreferido,
      dinero: this.form.dinero,
      rol: this.form.rol,
    };

    const nombreGuardado2 = this.form.nombre;

    this.usuarioService.actualizarUsuario(payload).subscribe({
      next: () => {
        this.cargando = false;
        this.modo = 'lista';
        this.mensajeEstado = `Entrenador "${nombreGuardado2}" actualizado exitosamente.`;
        this.cdr.detectChanges();
        this.cargarUsuarios(true);
      },
      error: (err) => {
        this.mensajeError = 'Error al actualizar: ' + (err.error ?? err.message);
        this.cargando = false;
        this.cdr.detectChanges();
      },
    });
  }
  /**
   * Elimina al usuario seleccionado tras pedir confirmación mediante un cuadro de diálogo.
   * Esta acción es irreversible.
   */
  eliminarSeleccionado(): void {
    const u = this.usuarioSeleccionado;
    if (!u) { this.mensajeError = 'Selecciona un entrenador primero.'; return; }

    const confirmar = window.confirm(
      `¿Eliminar al entrenador "${u.nombre}" (ID: ${u.id})? Esta acción es irreversible.`
    );
    if (!confirmar) return;

    this.cargando = true;
    this.limpiarMensajes();

    this.usuarioService.eliminarUsuario(u.id).subscribe({
      next: () => {
        this.mensajeEstado = `Entrenador "${u.nombre}" eliminado.`;
        this.usuarioSeleccionadoId = null;
        this.cargarUsuarios(true);
      },
      error: (err) => {
        this.mensajeError = 'Error al eliminar: ' + (err.error ?? err.message);
        this.cargando = false;
      },
    });
  }
  /**
   * Cancela la operación actual (crear o editar), regresando a la vista de lista
   * y limpiando el formulario y los mensajes en pantalla.
   */
    cancelar(): void {
    this.modo = 'lista';
    this.form = this.formVacio();
    this.limpiarMensajes();
  }
  /**
   * Genera la estructura base vacía para el formulario del entrenador.
   * * @returns Un objeto limpio con los valores por defecto.
   */
  private formVacio() {
    return { nombre: '', correo: '', contrasenia: '', idiomaPreferido: 'ES', dinero: 0, rol: 'USUARIO' };
  }
  /**
   * Valida la estructura básica del formulario asegurando que el nombre y correo existan.
   * * @param {boolean} requirePassword - Indica si la contraseña debe ser validada como obligatoria (true al crear).
   * @returns {boolean} Retorna `true` si el formulario es válido, de lo contrario `false`.
   */
  private validarForm(requirePassword: boolean): boolean {
    this.limpiarMensajes();
    if (!this.form.nombre.trim()) { this.mensajeError = 'El nombre es obligatorio.'; return false; }
    if (!this.form.correo.trim() || !this.form.correo.includes('@')) { this.mensajeError = 'Ingresa un correo válido.'; return false; }
    if (requirePassword && !this.form.contrasenia.trim()) { this.mensajeError = 'La contraseña es obligatoria.'; return false; }
    return true;
  }
  /**
   * Resetea las cadenas de texto utilizadas para mostrar retroalimentación al usuario.
   */
  private limpiarMensajes(): void { this.mensajeEstado = ''; this.mensajeError = ''; }
  /** Navega a la gestión de Pokémon */
  irAPokemon()      { this.router.navigate(['/admin-pokemon']); }
  /** Navega a la gestión de ataques */
  irAAtaques()      { this.router.navigate(['/admin-ataques']); }
  /** Navega a la gestión de objetos */
  irAObjetos()      { this.router.navigate(['/admin-objetos']); }
  /** Navega a la gestión de entrenadores */
  irAEntrenadores() { this.router.navigate(['/admin-entrenadores']); }
  /** Cierra la sesión y redirige al login de administrador */
  cerrarSesion()    { this.router.navigate(['/login-administrador']); }
}
