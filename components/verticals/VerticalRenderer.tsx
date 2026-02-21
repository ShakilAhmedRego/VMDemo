'use client'

import dynamic from 'next/dynamic'
import { Spinner } from '@/components/ui'

const VERTICAL_COMPONENTS: Record<string, React.ComponentType> = {
  dealflow: dynamic(() => import('./dealflow/Dashboard'), { loading: () => <Spinner /> }),
  salesintel: dynamic(() => import('./salesintel/Dashboard'), { loading: () => <Spinner /> }),
  supplyintel: dynamic(() => import('./supplyintel/Dashboard'), { loading: () => <Spinner /> }),
  clinicalintel: dynamic(() => import('./clinicalintel/Dashboard'), { loading: () => <Spinner /> }),
  legalintel: dynamic(() => import('./legalintel/Dashboard'), { loading: () => <Spinner /> }),
  marketresearch: dynamic(() => import('./marketresearch/Dashboard'), { loading: () => <Spinner /> }),
  academicintel: dynamic(() => import('./academicintel/Dashboard'), { loading: () => <Spinner /> }),
  creatorintel: dynamic(() => import('./creatorintel/Dashboard'), { loading: () => <Spinner /> }),
  gamingintel: dynamic(() => import('./gamingintel/Dashboard'), { loading: () => <Spinner /> }),
  realestateintel: dynamic(() => import('./realestateintel/Dashboard'), { loading: () => <Spinner /> }),
  privatecreditintel: dynamic(() => import('./privatecreditintel/Dashboard'), { loading: () => <Spinner /> }),
  cyberintel: dynamic(() => import('./cyberintel/Dashboard'), { loading: () => <Spinner /> }),
  biopharmintel: dynamic(() => import('./biopharmintel/Dashboard'), { loading: () => <Spinner /> }),
  industrialintel: dynamic(() => import('./industrialintel/Dashboard'), { loading: () => <Spinner /> }),
  govintel: dynamic(() => import('./govintel/Dashboard'), { loading: () => <Spinner /> }),
  insuranceintel: dynamic(() => import('./insuranceintel/Dashboard'), { loading: () => <Spinner /> }),
}

export default function VerticalRenderer({ verticalKey }: { verticalKey: string }) {
  const Component = VERTICAL_COMPONENTS[verticalKey] ?? VERTICAL_COMPONENTS['dealflow']
  return <Component />
}
