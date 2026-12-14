import { useEffect, useState } from 'react'

/**
 * Devuelve `value` solo después de que deja de cambiar durante `delay` ms.
 * Útil para no llamar al backend en cada tecla de una búsqueda.
 */
export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timeoutId = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timeoutId)
  }, [value, delay])

  return debounced
}
