import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { InventarioService } from '../services/inventario.service';
import { InventarioModel } from '../models/inventario.model';

@Component({
  selector: 'app-admin-objetos',
  standalone: false,
  templateUrl: './admin-objetos.html',
  styleUrl: './admin-objetos.css'
})
export class AdminObjetos implements OnInit {
  private router = inject(Router);
  private invService = inject(InventarioService);
  private cdr = inject(ChangeDetectorRef); // Inyección para forzar actualización

  textoBusqueda: string = '';
  objetoSeleccionado: number | null = null;
  listaObjetos: InventarioModel[] = [];

  ngOnInit() {
    this.cargarCatalogo();
  }

  cargarCatalogo() {
    // Si ya tienes la lógica de caché en el servicio, esto será instantáneo
    this.invService.listarCatalogo().subscribe({
      next: (data) => {
        this.listaObjetos = data || [];
        this.cdr.detectChanges(); // Fuerza a Angular a pintar los datos inmediatamente
      },
      error: (err) => {
        console.error("DEBUG: Error al cargar:", err);
      }
    });
  }

  get listaFiltrada() {
    if (!this.listaObjetos || this.listaObjetos.length === 0) return [];

    const busqueda = this.textoBusqueda.toLowerCase();

    return this.listaObjetos.filter(obj =>
      (obj.nombre && obj.nombre.toLowerCase().includes(busqueda)) ||
      (obj.id && obj.id.toString().includes(busqueda))
    );
  }

  seleccionarObjeto(id: number) {
    this.objetoSeleccionado = id;
  }

  irAPokemon() { this.router.navigate(['/admin-pokemon']); }
  irAAtaques() { this.router.navigate(['/admin-ataques']); }
  irAObjetos() { this.router.navigate(['/admin-objetos']); }
  irAEntrenadores() { this.router.navigate(['/admin-entrenadores']); }

  cerrarSesion() { this.router.navigate(['/login-administrador']); }

  aceptar() {
    if (this.objetoSeleccionado) {
      alert(`Gestionando objeto con ID: ${this.objetoSeleccionado}`);
    } else {
      alert("Por favor, selecciona un objeto primero.");
    }
  }
}
