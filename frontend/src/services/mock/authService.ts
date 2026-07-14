import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import type { User } from '../../types/domain';
import { delay, type AuthService } from '../types';

// Mock-first auth: users persisted locally, SHA-256 salted hashes via expo-crypto.
// A real backend replaces this file behind the same AuthService interface
// (JWT + bcrypt server-side, per the auth playbook).

interface StoredUser {
  id: string;
  name: string;
  email: string;
  provider: User['provider'];
  passwordHash?: string;
  salt?: string;
  externalId?: string;
}

const KEY = 'pietros-users';

async function hash(password: string, salt: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${password}`);
}

async function loadUsers(): Promise<StoredUser[]> {
  const raw = await AsyncStorage.getItem(KEY);
  return raw ? (JSON.parse(raw) as StoredUser[]) : [];
}

async function saveUsers(users: StoredUser[]): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(users));
}

function toUser(u: StoredUser): User {
  return { id: u.id, name: u.name, email: u.email, provider: u.provider };
}

function newId(): string {
  return `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// Demo account for testing: maria@pietros.app / pizza123
async function ensureDemoUser(users: StoredUser[]): Promise<StoredUser[]> {
  if (users.some((u) => u.email === 'maria@pietros.app')) return users;
  const salt = 'demo-salt';
  users.push({
    id: 'user-demo-maria',
    name: 'Maria Rossi',
    email: 'maria@pietros.app',
    provider: 'email',
    salt,
    passwordHash: await hash('pizza123', salt),
  });
  await saveUsers(users);
  return users;
}

export const mockAuthService: AuthService = {
  async signUpWithEmail(name, email, password) {
    await delay(500);
    const normalized = email.trim().toLowerCase();
    if (!name.trim()) throw new Error('Please enter your name.');
    if (!/^\S+@\S+\.\S+$/.test(normalized)) throw new Error('Please enter a valid email address.');
    if (password.length < 6) throw new Error('Password must be at least 6 characters.');
    const users = await ensureDemoUser(await loadUsers());
    if (users.some((u) => u.email === normalized)) throw new Error('An account with this email already exists.');
    const salt = Math.random().toString(36).slice(2, 10);
    const user: StoredUser = {
      id: newId(),
      name: name.trim(),
      email: normalized,
      provider: 'email',
      salt,
      passwordHash: await hash(password, salt),
    };
    await saveUsers([...users, user]);
    return toUser(user);
  },

  async signInWithEmail(email, password) {
    await delay(500);
    const normalized = email.trim().toLowerCase();
    const users = await ensureDemoUser(await loadUsers());
    const user = users.find((u) => u.email === normalized && u.provider === 'email');
    if (!user || !user.salt || user.passwordHash !== (await hash(password, user.salt))) {
      throw new Error('Incorrect email or password.');
    }
    return toUser(user);
  },

  // Placeholder-gated: with GOOGLE_OAUTH_CLIENT_ID_PLACEHOLDER a labeled TEST
  // identity is used; the real expo-auth-session flow passes a real profile in.
  async signInWithGoogle(profile) {
    await delay(600);
    const p = profile ?? { id: 'google-test-user', name: 'Google Test User', email: 'google.test@pietros.app' };
    const users = await loadUsers();
    let user = users.find((u) => u.provider === 'google' && u.externalId === p.id);
    if (!user) {
      user = { id: newId(), name: p.name, email: p.email.toLowerCase(), provider: 'google', externalId: p.id };
      await saveUsers([...users, user]);
    }
    return toUser(user);
  },

  // Real expo-apple-authentication credential on iOS; Apple only shares
  // name/email on FIRST sign-in, so we persist them keyed by Apple user id.
  async signInWithApple(credential) {
    await delay(400);
    const c = credential ?? { id: 'apple-test-user', name: 'Apple Test User', email: 'apple.test@pietros.app' };
    const users = await loadUsers();
    let user = users.find((u) => u.provider === 'apple' && u.externalId === c.id);
    if (!user) {
      user = {
        id: newId(),
        name: c.name?.trim() || 'Pietro’s Guest',
        email: (c.email ?? `${c.id.slice(0, 10)}@privaterelay.pietros.app`).toLowerCase(),
        provider: 'apple',
        externalId: c.id,
      };
      await saveUsers([...users, user]);
    }
    return toUser(user);
  },
};
