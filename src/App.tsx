import { useEffect } from 'react'
import { RouterProvider } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { seedMockData } from '@/lib/mockAdminData'
import { router } from './router'

export default function App() {
  const dispatch = useAppDispatch()
  const tenantCount = useAppSelector((state) => state.tenants.tenants.length)

  useEffect(() => {
    if (tenantCount === 0) {
      seedMockData(dispatch)
    }
  // Run only once after initial hydration — tenantCount used only as a guard
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <RouterProvider router={router} />
}
