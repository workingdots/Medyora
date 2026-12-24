'use client'

import { createContext, useCallback, useContext, useMemo, useState } from 'react'

type PackageSelectionValue = {
  selectedId: string
  select: (id: string) => void
}

const PackageSelectionContext = createContext<PackageSelectionValue | null>(null)

/**
 * Keeps the package chosen in the comparison section in sync with the
 * quotation form further down the page.
 */
export function PackageSelectionProvider({
  children,
  initialId = '',
}: {
  children: React.ReactNode
  initialId?: string
}) {
  const [selectedId, setSelectedId] = useState(initialId)
  const select = useCallback((id: string) => setSelectedId(id), [])
  const value = useMemo(() => ({ selectedId, select }), [selectedId, select])

  return (
    <PackageSelectionContext.Provider value={value}>{children}</PackageSelectionContext.Provider>
  )
}

export function usePackageSelection() {
  return useContext(PackageSelectionContext)
}
