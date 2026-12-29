import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canChangeOwnRole,
  canDisableOrDemoteLastAdmin,
  canPublishNews,
  containsSystemSettingsKeys,
  getRoleLabel,
  getRolePermissions,
  isAdministrator,
  isEditorOrAdministrator,
  isValidAppRole,
  normalizeNewsStatus,
  normalizeRole,
  resolveNewsActivityAction,
  summarizeChangedFields,
} from '../src/lib/rbac.ts';
import {
  createAdminSessionToken,
  hashPassword,
  verifyAdminSessionToken,
  verifyPassword,
} from '../src/lib/adminAuth.ts';

test('normalizeRole maps legacy roles strictly to 3 roles without super_admin', () => {
  assert.equal(normalizeRole('super_admin'), 'administrator');
  assert.equal(normalizeRole('administrator'), 'administrator');
  assert.equal(normalizeRole('admin'), 'editor');
  assert.equal(normalizeRole('editor'), 'editor');
  assert.equal(normalizeRole('viewer'), 'viewer');
  assert.equal(normalizeRole('unknown'), 'viewer');
  assert.equal(getRoleLabel('super_admin'), 'Administrator');
  assert.equal(getRoleLabel('admin'), 'Editor');
  assert.equal(isValidAppRole('administrator'), true);
  assert.equal(isValidAppRole('editor'), true);
  assert.equal(isValidAppRole('viewer'), true);
  assert.equal(isValidAppRole('super_admin'), false);
});

test('role permission matrix enforces strict separation across 3 roles', () => {
  const adminPerms = getRolePermissions('administrator');
  const editorPerms = getRolePermissions('editor');
  const viewerPerms = getRolePermissions('viewer');

  assert.equal(adminPerms.canManageUsers, true);
  assert.equal(adminPerms.canManageSystemSettings, true);
  assert.equal(adminPerms.canManageAiSettings, true);
  assert.equal(adminPerms.canManageGaSettings, true);
  assert.equal(adminPerms.canViewActivityLog, true);

  assert.equal(editorPerms.canEditContent, true);
  assert.equal(editorPerms.canDeleteContent, true);
  assert.equal(editorPerms.canViewAnalytics, true);
  assert.equal(editorPerms.canManageUsers, false);
  assert.equal(editorPerms.canManageSystemSettings, false);
  assert.equal(editorPerms.canManageAiSettings, false);
  assert.equal(editorPerms.canManageGaSettings, false);
  assert.equal(editorPerms.canViewActivityLog, false);

  assert.equal(viewerPerms.canViewDashboard, true);
  assert.equal(viewerPerms.canViewAnalytics, true);
  assert.equal(viewerPerms.canEditContent, false);
  assert.equal(viewerPerms.canDeleteContent, false);
  assert.equal(viewerPerms.canManageMessages, false);
  assert.equal(viewerPerms.canChangeOwnPassword, false);

  assert.equal(isAdministrator('administrator'), true);
  assert.equal(isAdministrator('editor'), false);
  assert.equal(isEditorOrAdministrator('editor'), true);
  assert.equal(isEditorOrAdministrator('viewer'), false);
});

test('news workflow respects draft/published/archived and editor publish policy', () => {
  assert.equal(normalizeNewsStatus('draft'), 'draft');
  assert.equal(normalizeNewsStatus('archived'), 'archived');
  assert.equal(normalizeNewsStatus('published'), 'published');

  assert.equal(canPublishNews('administrator', false), true);
  assert.equal(canPublishNews('editor', true), true);
  assert.equal(canPublishNews('editor', false), false);
  assert.equal(canPublishNews('viewer', true), false);

  assert.equal(resolveNewsActivityAction('draft', 'published', false), 'Mempublikasikan');
  assert.equal(resolveNewsActivityAction('published', 'archived', false), 'Mengarsipkan');
  assert.equal(resolveNewsActivityAction(null, 'draft', true), 'Menambahkan');
  assert.equal(resolveNewsActivityAction('draft', 'draft', false), 'Mengubah');
});

test('admin safety guards prevent self role change and disabling last administrator', () => {
  assert.equal(canChangeOwnRole(1, 1, 'administrator', 'editor').allowed, false);
  assert.equal(canChangeOwnRole(1, 1, 'administrator', 'administrator').allowed, true);
  assert.equal(canChangeOwnRole(1, 2, 'administrator', 'editor').allowed, true);

  assert.equal(
    canDisableOrDemoteLastAdmin({
      activeAdminCount: 1,
      targetCurrentRole: 'administrator',
      targetCurrentIsActive: true,
      nextIsActive: false,
    }).allowed,
    false
  );
  assert.equal(
    canDisableOrDemoteLastAdmin({
      activeAdminCount: 1,
      targetCurrentRole: 'administrator',
      targetCurrentIsActive: true,
      nextRole: 'editor',
    }).allowed,
    false
  );
  assert.equal(
    canDisableOrDemoteLastAdmin({
      activeAdminCount: 1,
      targetCurrentRole: 'administrator',
      targetCurrentIsActive: true,
      isDelete: true,
    }).allowed,
    false
  );
  assert.equal(
    canDisableOrDemoteLastAdmin({
      activeAdminCount: 2,
      targetCurrentRole: 'administrator',
      targetCurrentIsActive: true,
      nextIsActive: false,
    }).allowed,
    true
  );
});

test('editor settings guard blocks system keys and summarizeChangedFields redacts passwords', () => {
  assert.equal(containsSystemSettingsKeys(['officeAddress', 'profileAbout']), false);
  assert.equal(containsSystemSettingsKeys(['officeAddress', 'editorCanPublishNews']), true);
  assert.equal(containsSystemSettingsKeys(['aiCustomInstructions']), true);
  assert.equal(containsSystemSettingsKeys(['gaMeasurementId']), true);

  const summary = summarizeChangedFields(
    { name: 'Budi', passwordHash: 'old_hash', role: 'editor' },
    { name: 'Budi Santoso', passwordHash: 'new_hash', role: 'administrator' }
  );
  assert.equal(summary.includes('passwordHash'), false);
  assert.equal(summary.includes('new_hash'), false);
  assert.equal(summary.includes('Budi Santoso'), true);
  assert.equal(summary.includes('administrator'), true);
});

test('adminAuth scrypt hashing and session token expiry work reliably', async () => {
  const hash = await hashPassword('Rahasia123!');
  assert.equal(await verifyPassword('Rahasia123!', hash), true);
  assert.equal(await verifyPassword('SalahPassword', hash), false);

  const session = createAdminSessionToken({
    userId: 10,
    uid: 'pw:10',
    email: 'admin@example.com',
    username: 'admin10',
    role: 'administrator',
  });
  assert.ok(session.expiresAt > Date.now());
  const verified = verifyAdminSessionToken(session.token);
  assert.ok(verified);
  assert.equal(verified?.userId, 10);
  assert.equal(verified?.uid, 'pw:10');
  assert.equal(verified?.role, 'administrator');
  assert.equal(verifyAdminSessionToken(`${session.token}tampered`), null);
});
