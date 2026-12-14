/**
 * Tests de la búsqueda paginada de clientes en el servidor
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { clientsService, type ClientsPage } from '../clients'

vi.mock('../api/client', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}))

import { apiClient } from '../api/client'

const emptyPage: ClientsPage = {
  items: [],
  pagination: {
    total: 0,
    count: 0,
    page: 1,
    pages: 0,
    per_page: 20,
    has_next: false,
    has_previous: false,
  },
}

describe('clientsService.searchClients', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(apiClient.get).mockResolvedValue(emptyPage)
  })

  it('pide la primera página paginada de clientes activos por defecto', async () => {
    const result = await clientsService.searchClients()

    expect(apiClient.get).toHaveBeenCalledWith('/clients', {
      paginated: 'true',
      skip: '0',
      limit: '20',
      active_only: 'true',
    })
    expect(result).toEqual(emptyPage)
  })

  it('convierte página y tamaño en skip y limit', async () => {
    await clientsService.searchClients({ page: 3, pageSize: 50 })

    expect(apiClient.get).toHaveBeenCalledWith(
      '/clients',
      expect.objectContaining({ skip: '100', limit: '50' })
    )
  })

  it('envía la búsqueda sin espacios alrededor', async () => {
    await clientsService.searchClients({ search: '  tienda  ' })

    expect(apiClient.get).toHaveBeenCalledWith(
      '/clients',
      expect.objectContaining({ search: 'tienda' })
    )
  })

  it('no envía search cuando la búsqueda está vacía', async () => {
    await clientsService.searchClients({ search: '   ' })

    const params = vi.mocked(apiClient.get).mock.calls[0][1]
    expect(params).not.toHaveProperty('search')
  })

  it('permite incluir clientes inactivos', async () => {
    await clientsService.searchClients({ active_only: false })

    expect(apiClient.get).toHaveBeenCalledWith(
      '/clients',
      expect.objectContaining({ active_only: 'false' })
    )
  })
})
