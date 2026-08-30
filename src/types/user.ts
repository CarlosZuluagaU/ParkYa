export type UserRole = 'driver' | 'owner';

export interface BaseUser {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  role: UserRole;
  createdAt: string;
}

export interface DriverProfile extends BaseUser {
  role: 'driver';
  vehicleIds: string[];
  favoriteSpaceIds: string[];
}

export interface BankAccount {
  bankName: string;
  accountNumber: string;
  accountType: 'savings' | 'checking';
}

export interface OwnerProfile extends BaseUser {
  role: 'owner';
  businessName: string;
  spaceIds: string[];
  bankAccount?: BankAccount;
}

export type AppUser = DriverProfile | OwnerProfile;

export function isDriver(user: AppUser | null): user is DriverProfile {
  return user?.role === 'driver';
}

export function isOwner(user: AppUser | null): user is OwnerProfile {
  return user?.role === 'owner';
}
