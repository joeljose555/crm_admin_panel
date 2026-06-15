import { combineReducers } from '@reduxjs/toolkit'
import tenantReducer from './slices/tenantSlice'
import billingReducer from './slices/billingSlice'
import activityReducer from './slices/activitySlice'
import supportReducer from './slices/supportSlice'
import announcementReducer from './slices/announcementSlice'
import adminUserReducer from './slices/adminUserSlice'

export const rootReducer = combineReducers({
  tenants: tenantReducer,
  billing: billingReducer,
  activity: activityReducer,
  support: supportReducer,
  announcements: announcementReducer,
  adminUsers: adminUserReducer,
})

export type RootReducerState = ReturnType<typeof rootReducer>
