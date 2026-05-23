import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { UsuarioService } from '../services/usuario.service';
import { UsuarioModel } from '../models/usuario.model';

type Modo = 'lista' | 'crear' | 'editar';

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

  // ─── Estado ───────────────────────────────────────────────────────────────
  modo: Modo = 'lista';
  mensajeEstado: string = '';
  mensajeError: string = '';
  cargando: boolean = false;

  // ─── Datos ────────────────────────────────────────────────────────────────
  listaUsuarios: UsuarioModel[] = [];
  usuarioSeleccionadoId: number | null = null;

  // ─── Formulario ───────────────────────────────────────────────────────────
  form: {
    id?: number;
    nombre: string;
    correo: string;
    contrasenia: string;
    idiomaPreferido: string;
    dinero: number;
    rol: string;
  } = this.formVacio();

  // ──────────────────────────────────────────────────────────────────────────
  ngOnInit(): void {
    this.cargarUsuarios();
  }

  // ──────────────────────────────────────────────────────────────────────────
  cargarUsuarios(): void {
    this.cargando = true;
    this.limpiarMensajes();

    // ── Seguro de emergencia: si tras 2 s sigue cargando, forzar detección ──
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
        console.log('Usuarios recibidos del backend:', todos);

        // ── FIX: incluye usuarios con rol null, vacío o 'USUARIO'
        //    Excluye únicamente ADMINISTRADOR / ROLE_ADMINISTRADOR
        this.listaUsuarios = todos.filter(
          (u) =>
            u.rol !== 'ADMINISTRADOR' &&
            u.rol !== 'ROLE_ADMINISTRADOR'
        );
        console.log('Lista tras filtro:', this.listaUsuarios);
        this.cargando = false;
        this.cdr.detectChanges();   // fuerza repintado inmediato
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

  // ──────────────────────────────────────────────────────────────────────────
  seleccionarUsuario(id: number): void {
    this.usuarioSeleccionadoId = id === this.usuarioSeleccionadoId ? null : id;
    this.limpiarMensajes();
  }

  get usuarioSeleccionado(): UsuarioModel | undefined {
    return this.listaUsuarios.find((u) => u.id === this.usuarioSeleccionadoId);
  }

  // ──────────────────────────────────────────────────────────────────────────
  abrirCrear(): void {
    this.form = this.formVacio();
    this.modo = 'crear';
    this.limpiarMensajes();
  }

  confirmarCrear(): void {
    if (!this.validarForm(true)) return;
    this.cargando = true;

    const nombreGuardado = this.form.nombre;

    this.usuarioService.crearUsuario({ ...this.form }).subscribe({
      next: () => {
        // Primero salir del form y mostrar mensaje, LUEGO recargar
        this.cargando = false;
        this.modo = 'lista';
        this.mensajeEstado = `¡Entrenador "${nombreGuardado}" registrado exitosamente!`;
        this.cdr.detectChanges();
        this.cargarUsuarios();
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

  // ──────────────────────────────────────────────────────────────────────────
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
        this.cargarUsuarios();
      },
      error: (err) => {
        this.mensajeError = 'Error al actualizar: ' + (err.error ?? err.message);
        this.cargando = false;
        this.cdr.detectChanges();
      },
    });
  }

  // ──────────────────────────────────────────────────────────────────────────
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
        this.cargarUsuarios();
      },
      error: (err) => {
        this.mensajeError = 'Error al eliminar: ' + (err.error ?? err.message);
        this.cargando = false;
      },
    });
  }

  // ──────────────────────────────────────────────────────────────────────────
  cancelar(): void {
    this.modo = 'lista';
    this.form = this.formVacio();
    this.limpiarMensajes();
  }

  private formVacio() {
    return { nombre: '', correo: '', contrasenia: '', idiomaPreferido: 'ES', dinero: 0, rol: 'USUARIO' };
  }

  private validarForm(requirePassword: boolean): boolean {
    this.limpiarMensajes();
    if (!this.form.nombre.trim()) { this.mensajeError = 'El nombre es obligatorio.'; return false; }
    if (!this.form.correo.trim() || !this.form.correo.includes('@')) { this.mensajeError = 'Ingresa un correo válido.'; return false; }
    if (requirePassword && !this.form.contrasenia.trim()) { this.mensajeError = 'La contraseña es obligatoria.'; return false; }
    return true;
  }

  private limpiarMensajes(): void { this.mensajeEstado = ''; this.mensajeError = ''; }

  // ──────────────────────────────────────────────────────────────────────────
  irAPokemon()      { this.router.navigate(['/admin-pokemon']); }
  irAAtaques()      { this.router.navigate(['/admin-ataques']); }
  irAObjetos()      { this.router.navigate(['/admin-objetos']); }
  irAEntrenadores() { this.router.navigate(['/admin-entrenadores']); }
  cerrarSesion()    { this.router.navigate(['/login-administrador']); }
}
