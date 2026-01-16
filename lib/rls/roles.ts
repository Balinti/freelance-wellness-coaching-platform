export type UserRole = 'user' | 'coach' | 'admin'

export function canAccessCoachPortal(role: UserRole | null): boolean {
  return role === 'coach' || role === 'admin'
}

export function canAccessAdminPortal(role: UserRole | null): boolean {
  return role === 'admin'
}

export function canReviewSubmissions(role: UserRole | null): boolean {
  return role === 'coach' || role === 'admin'
}

export function canModerateContent(role: UserRole | null): boolean {
  return role === 'admin'
}

export function canAssignRoles(role: UserRole | null): boolean {
  return role === 'admin'
}
