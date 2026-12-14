import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { clientsService, type Client } from '@/services/clients'
import { Check, ChevronsUpDown, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'

// Cantidad de resultados que se traen por búsqueda
const CLIENT_PICKER_PAGE_SIZE = 20

function clientLabel(client: Pick<Client, 'name' | 'phone'>): string {
  return `${client.name}${client.phone ? ` (${client.phone})` : ''}`
}

interface ClientComboboxProps {
  /** Cliente elegido. Se guarda el objeto para mostrar su nombre aunque no
   *  esté en los resultados de la búsqueda actual. */
  value: Client | null
  onValueChange: (client: Client | null) => void
  placeholder?: string
  disabled?: boolean
  className?: string
}

/**
 * Selector de cliente que busca en el servidor mientras se escribe.
 * No descarga la lista completa: trae una página de resultados por búsqueda.
 */
export function ClientCombobox({
  value,
  onValueChange,
  placeholder = 'Selecciona un cliente',
  disabled = false,
  className,
}: ClientComboboxProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedValue(search.trim(), 300)

  const { data, isFetching, isError } = useQuery({
    queryKey: ['clients', 'picker', debouncedSearch],
    queryFn: () =>
      clientsService.searchClients({
        search: debouncedSearch,
        pageSize: CLIENT_PICKER_PAGE_SIZE,
        active_only: true,
      }),
    enabled: open,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  })

  const results = data?.items ?? []
  const total = data?.pagination.total ?? 0
  const isSearching = isFetching || search.trim() !== debouncedSearch

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen)
    if (!nextOpen) setSearch('')
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          variant='outline'
          role='combobox'
          aria-expanded={open}
          className={cn('w-full justify-between', className)}
          disabled={disabled}
        >
          <span className='truncate text-left'>
            {value ? clientLabel(value) : placeholder}
          </span>
          <ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-[--radix-popover-trigger-width] p-0'>
        {/* shouldFilter={false}: el filtrado lo hace el servidor */}
        <Command shouldFilter={false}>
          <CommandInput
            value={search}
            onValueChange={setSearch}
            placeholder='Buscar por nombre, teléfono o NIT'
          />
          <CommandList className='max-h-[300px]'>
            {results.length === 0 && (
              <CommandEmpty>
                {isError
                  ? 'No se pudieron cargar los clientes.'
                  : isSearching
                    ? 'Buscando…'
                    : 'No hay clientes con ese dato.'}
              </CommandEmpty>
            )}
            {results.length > 0 && (
              <CommandGroup>
                {results.map((client) => (
                  <CommandItem
                    key={client.id}
                    value={String(client.id)}
                    onSelect={() => {
                      onValueChange(value?.id === client.id ? null : client)
                      handleOpenChange(false)
                    }}
                    className='flex items-center'
                  >
                    <Check
                      className={cn(
                        'mr-2 h-4 w-4 shrink-0',
                        value?.id === client.id ? 'opacity-100' : 'opacity-0'
                      )}
                    />
                    <span className='truncate' title={clientLabel(client)}>
                      {clientLabel(client)}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
          {(total > results.length || (isSearching && results.length > 0)) && (
            <div className='text-muted-foreground flex items-center gap-2 border-t px-3 py-2 text-xs'>
              {isSearching && (
                <Loader2 className='h-3 w-3 animate-spin' aria-hidden='true' />
              )}
              {total > results.length
                ? `Mostrando ${results.length} de ${total.toLocaleString('es-GT')}. Escribe para afinar la búsqueda.`
                : 'Buscando…'}
            </div>
          )}
        </Command>
      </PopoverContent>
    </Popover>
  )
}
