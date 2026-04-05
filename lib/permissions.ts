import { Role } from '@prisma/client';

type Permission = {
  read: boolean;
  create: boolean;
  update: boolean;
  delete: boolean;
};

type Permissions = {
  [key in Role]: {
    records: Permission;
    users: Permission;
    dashboard: { read: boolean };
  };
};

export const permissions: Permissions = {
  VIEWER: {
    records: { read: true, create: false, update: false, delete: false },
    users: { read: false, create: false, update: false, delete: false },
    dashboard: { read: true }
  },
  ANALYST: {
    records: { read: true, create: false, update: false, delete: false },
    users: { read: false, create: false, update: false, delete: false },
    dashboard: { read: true }
  },
  ADMIN: {
    records: { read: true, create: true, update: true, delete: true },
    users: { read: true, create: true, update: true, delete: true },
    dashboard: { read: true }
  }
};

export function can(
  role: Role,
  resource: keyof Permissions[Role],
  action: string
): boolean {
  const resourcePermissions = permissions[role]?.[resource];
  if (!resourcePermissions) return false;
  
  return (resourcePermissions as any)[action] ?? false;
}