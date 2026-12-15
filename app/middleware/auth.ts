export default defineNuxtRouteMiddleware((to) => {
  if (!import.meta.client) return

  const { user, restoreSession } = useAuth()
  restoreSession()

  if (!user.value) {
    return navigateTo('/login')
  }

  const allowedRoles = to.meta.roles as string[] | undefined
  if (allowedRoles && !allowedRoles.includes(user.value.role)) {
    return navigateTo('/dashboard')
  }
})
