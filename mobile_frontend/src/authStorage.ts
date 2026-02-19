import AsyncStorage from '@react-native-async-storage/async-storage';

import { AuthToken } from './api';

const AUTH_TOKEN_KEY = 'authToken';
const EXPIRY_SKEW_MS = 30_000;

export async function saveAuthToken(token: AuthToken): Promise<void> {
    await AsyncStorage.setItem(AUTH_TOKEN_KEY, JSON.stringify(token));
}

export async function loadAuthToken(): Promise<AuthToken | null> {
    const raw = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
    if (!raw) {
        return null;
    }

    try {
        const token = JSON.parse(raw) as AuthToken;
        if (!token || typeof token.token !== 'string' || typeof token.expiry !== 'string') {
            return null;
        }
        return token;
    } catch {
        return null;
    }
}

export async function clearAuthToken(): Promise<void> {
    await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
}

export function isAuthTokenValid(token: AuthToken | null): boolean {
    if (!token || typeof token.expiry !== 'string') {
        return false;
    }

    const expiryMs = Date.parse(token.expiry);
    if (!Number.isFinite(expiryMs)) {
        return false;
    }

    return expiryMs - Date.now() > EXPIRY_SKEW_MS;
}
