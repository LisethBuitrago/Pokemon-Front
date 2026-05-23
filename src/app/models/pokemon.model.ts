export interface PokemonModel {
  id?: number;
  pokeApiId: number;
  apodo: string;
  nivel: number;
  experienciaAcumulada: number;
  saludActual: number;
  saludMaxima: number;
  nombreAtaque1: string;
  nombreAtaque2: string;
  nombreAtaque3: string;
  nombreAtaque4: string;
  idUsuarioPropietario?: number | null;
  estado: string;
  estadoAlterado?: string;
  tipos?: string[];
  ataque?: number;
  defensa?: number;
  velocidad?: number;
}
