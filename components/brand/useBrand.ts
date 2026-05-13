'use client'

import { useContext } from 'react'
import BrandContext from './BrandContext'

export function useBrand() {
  return useContext(BrandContext)
}
