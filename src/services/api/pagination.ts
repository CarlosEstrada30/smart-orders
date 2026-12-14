// Tipos compartidos para respuestas paginadas del backend (PaginatedResponse)

export interface PaginationMeta {
  total: number // Total de registros que cumplen los filtros
  count: number // Registros en la página actual
  page: number // Página actual (desde 1)
  pages: number // Total de páginas
  per_page: number // Registros por página
  has_next: boolean
  has_previous: boolean
}

export interface PaginatedResponse<T> {
  items: T[]
  pagination: PaginationMeta
}
