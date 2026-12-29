export type AppRole = 'administrator' | 'editor' | 'viewer';

export type NewsStatus = 'draft' | 'published' | 'archived';

export const APP_ROLES: readonly AppRole[] = ['administrator', 'editor', 'viewer'];

export const ROLE_LABELS: Record<AppRole, string> = {
  administrator: 'Administrator',
  editor: 'Editor',
  viewer: 'Viewer',
};

export interface RolePermissions {
  canViewDashboard: boolean;
  canViewAnalytics: boolean;
  canEditContent: boolean;
  canDeleteContent: boolean;
  canManageUsers: boolean;
  canManageSystemSettings: boolean;
  canManageAiSettings: boolean;
  canManageGaSettings: boolean;
  canViewActivityLog: boolean;
  canManageMessages: boolean;
  canChangeOwnPassword: boolean;
}

export const ROLE_PERMISSIONS: Record<AppRole, RolePermissions> = {
  administrator: {
    canViewDashboard: true,
    canViewAnalytics: true,
    canEditContent: true,
    canDeleteContent: true,
    canManageUsers: true,
    canManageSystemSettings: true,
    canManageAiSettings: true,
    canManageGaSettings: true,
    canViewActivityLog: true,
    canManageMessages: true,
    canChangeOwnPassword: true,
  },
  editor: {
    canViewDashboard: true,
    canViewAnalytics: true,
    canEditContent: true,
    canDeleteContent: true,
    canManageUsers: false,
    canManageSystemSettings: false,
    canManageAiSettings: false,
    canManageGaSettings: false,
    canViewActivityLog: false,
    canManageMessages: true,
    canChangeOwnPassword: true,
  },
  viewer: {
    canViewDashboard: true,
    canViewAnalytics: true,
    canEditContent: false,
    canDeleteContent: false,
    canManageUsers: false,
    canManageSystemSettings: false,
    canManageAiSettings: false,
    canManageGaSettings: false,
    canViewActivityLog: false,
    canManageMessages: false,
    canChangeOwnPassword: false,
  },
};

/**
 * Normalizes legacy role names into the 3-role RBAC model.
 * super_admin -> administrator, admin -> editor, everything else -> viewer.
 */
export function normalizeRole(raw: string | undefined | null): AppRole {
  const val = (raw || '').trim().toLowerCase();
  if (val === 'administrator' || val === 'super_admin') return 'administrator';
  if (val === 'editor' || val === 'admin') return 'editor';
  return 'viewer';
}

export function getRoleLabel(raw: string | undefined | null): string {
  return ROLE_LABELS[normalizeRole(raw)];
}

export function getRolePermissions(raw: string | undefined | null): RolePermissions {
  return ROLE_PERMISSIONS[normalizeRole(raw)];
}

export function isAdministrator(raw: string | undefined | null): boolean {
  return normalizeRole(raw) === 'administrator';
}

export function isEditorOrAdministrator(raw: string | undefined | null): boolean {
  const role = normalizeRole(raw);
  return role === 'administrator' || role === 'editor';
}

export function isValidAppRole(raw: string | undefined | null): raw is AppRole {
  return raw === 'administrator' || raw === 'editor' || raw === 'viewer';
}

export function normalizeNewsStatus(raw: string | undefined | null): NewsStatus {
  const val = (raw || '').trim().toLowerCase();
  if (val === 'draft') return 'draft';
  if (val === 'archived') return 'archived';
  return 'published';
}

export function canPublishNews(
  roleRaw: string | undefined | null,
  editorCanPublishNews: boolean
): boolean {
  const role = normalizeRole(roleRaw);
  if (role === 'administrator') return true;
  if (role === 'editor') return Boolean(editorCanPublishNews);
  return false;
}

export function canChangeOwnRole(
  actorId: number,
  targetId: number,
  currentRole: AppRole,
  nextRole: AppRole
): { allowed: boolean; error?: string } {
  if (actorId === targetId && currentRole !== nextRole) {
    return {
      allowed: false,
      error: 'Anda tidak dapat mengubah peran akun Anda sendiri.',
    };
  }
  return { allowed: true };
}

export function canDisableOrDemoteLastAdmin(params: {
  activeAdminCount: number;
  targetCurrentRole: AppRole;
  targetCurrentIsActive: boolean;
  nextRole?: AppRole;
  nextIsActive?: boolean;
  isDelete?: boolean;
}): { allowed: boolean; error?: string } {
  const wasActiveAdmin =
    params.targetCurrentRole === 'administrator' && params.targetCurrentIsActive;
  if (!wasActiveAdmin) return { allowed: true };

  const willStillBeActiveAdmin =
    !params.isDelete &&
    (params.nextRole ?? params.targetCurrentRole) === 'administrator' &&
    (params.nextIsActive ?? params.targetCurrentIsActive) === true;

  if (!willStillBeActiveAdmin && params.activeAdminCount <= 1) {
    return {
      allowed: false,
      error:
        'Tidak dapat menonaktifkan, menghapus, atau menurunkan peran Administrator terakhir yang aktif.',
    };
  }
  return { allowed: true };
}

export function resolveNewsActivityAction(
  previousStatus: NewsStatus | null,
  nextStatus: NewsStatus,
  isCreate: boolean
): string {
  if (previousStatus !== 'published' && nextStatus === 'published') {
    return 'Mempublikasikan';
  }
  if (previousStatus !== 'archived' && nextStatus === 'archived') {
    return 'Mengarsipkan';
  }
  return isCreate ? 'Menambahkan' : 'Mengubah';
}

export function summarizeChangedFields(
  before: Record<string, unknown>,
  after: Record<string, unknown>,
  sensitiveKeys: string[] = ['passwordHash', 'password', 'newPassword', 'currentPassword']
): string {
  const changes: Record<string, { from: unknown; to: unknown }> = {};
  const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
  for (const key of keys) {
    if (sensitiveKeys.includes(key)) continue;
    const prevVal = before[key];
    const nextVal = after[key];
    const prevStr = JSON.stringify(prevVal);
    const nextStr = JSON.stringify(nextVal);
    if (prevStr !== nextStr) {
      changes[key] = {
        from:
          typeof prevVal === 'string' && prevVal.length > 80
            ? `${prevVal.slice(0, 77)}...`
            : prevVal,
        to:
          typeof nextVal === 'string' && nextVal.length > 80
            ? `${nextVal.slice(0, 77)}...`
            : nextVal,
      };
    }
  }
  const serialized = JSON.stringify(changes);
  if (serialized === '{}') return '';
  return serialized.length > 1000 ? `${serialized.slice(0, 997)}...` : serialized;
}

export const EDITOR_ALLOWED_SETTINGS_KEYS = new Set<string>([
  'heroHeadline',
  'heroSubheadline',
  'heroImageUrl',
  'heroPrimaryCta',
  'heroSecondaryCta',
  'profileImageUrl',
  'profileAbout',
  'profileVision',
  'profileMissions',
  'profileCommitment',
  'profileAdvantages',
  'profileExperience',
  'stats',
  'officeAddress',
  'garageAddress',
  'cityProvince',
  'postalCode',
  'phoneDisplay',
  'phoneDial',
  'whatsappNumber',
  'whatsappDisplay',
  'email',
  'operatingHours',
  'mapLat',
  'mapLng',
  'mapEmbedUrl',
  'googleMapsDirectionsUrl',
  'googleMapsReviewsUrl',
  'googleMapsPlaceId',
]);

export function containsSystemSettingsKeys(bodyKeys: string[]): boolean {
  return bodyKeys.some((k) => !EDITOR_ALLOWED_SETTINGS_KEYS.has(k));
}
