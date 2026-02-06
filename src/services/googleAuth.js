import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CONFIG } from '../utils/constants';

// WebブラウザセッションがAuthSessionの完了を待つようにする
WebBrowser.maybeCompleteAuthSession();

const STORAGE_KEY_ACCESS_TOKEN = '@alcohol_check_access_token';
const STORAGE_KEY_REFRESH_TOKEN = '@alcohol_check_refresh_token';
const STORAGE_KEY_TOKEN_EXPIRY = '@alcohol_check_token_expiry';

// OAuth 2.0エンドポイント
const discovery = {
  authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenEndpoint: 'https://oauth2.googleapis.com/token',
  revocationEndpoint: 'https://oauth2.googleapis.com/revoke',
};

/**
 * OAuth 2.0ログイン
 * @returns {Promise<string>} アクセストークン
 */
export const login = async () => {
  try {
    const redirectUri = AuthSession.makeRedirectUri({
      scheme: 'alcoholcheck',
      path: 'oauth',
    });

    console.log('Redirect URI:', redirectUri);

    const authRequestConfig = {
      responseType: AuthSession.ResponseType.Code,
      clientId: CONFIG.GOOGLE_CLIENT_ID,
      redirectUri,
      scopes: [CONFIG.SHEETS_API_SCOPE],
      usePKCE: true,
    };

    const authRequest = new AuthSession.AuthRequest(authRequestConfig);

    const result = await authRequest.promptAsync(discovery);

    if (result.type === 'success') {
      const { code } = result.params;

      // 認証コードをアクセストークンに交換
      const tokenResponse = await AuthSession.exchangeCodeAsync(
        {
          code,
          clientId: CONFIG.GOOGLE_CLIENT_ID,
          clientSecret: CONFIG.GOOGLE_CLIENT_SECRET,
          redirectUri,
          extraParams: {
            code_verifier: authRequest.codeVerifier,
          },
        },
        discovery
      );

      const { accessToken, refreshToken, expiresIn } = tokenResponse;

      // トークンを保存
      await saveTokens(accessToken, refreshToken, expiresIn);

      return accessToken;
    } else {
      throw new Error('ログインがキャンセルされました');
    }
  } catch (error) {
    console.error('Login error:', error);
    throw new Error('ログインに失敗しました');
  }
};

/**
 * ログアウト
 * @returns {Promise<void>}
 */
export const logout = async () => {
  try {
    // トークンを削除
    await AsyncStorage.multiRemove([
      STORAGE_KEY_ACCESS_TOKEN,
      STORAGE_KEY_REFRESH_TOKEN,
      STORAGE_KEY_TOKEN_EXPIRY,
    ]);

    console.log('Logged out successfully');
  } catch (error) {
    console.error('Logout error:', error);
    throw new Error('ログアウトに失敗しました');
  }
};

/**
 * アクセストークンを取得（期限切れの場合は更新）
 * @returns {Promise<string|null>} アクセストークン
 */
export const getAccessToken = async () => {
  try {
    const accessToken = await AsyncStorage.getItem(STORAGE_KEY_ACCESS_TOKEN);
    const expiryTime = await AsyncStorage.getItem(STORAGE_KEY_TOKEN_EXPIRY);

    if (!accessToken || !expiryTime) {
      return null;
    }

    const now = Date.now();
    const expiry = parseInt(expiryTime, 10);

    // トークンが期限切れかチェック（5分の余裕を持たせる）
    if (now >= expiry - 5 * 60 * 1000) {
      console.log('Token expired, refreshing...');
      return await refreshToken();
    }

    return accessToken;
  } catch (error) {
    console.error('Error getting access token:', error);
    return null;
  }
};

/**
 * トークンを更新
 * @returns {Promise<string>} 新しいアクセストークン
 */
export const refreshToken = async () => {
  try {
    const storedRefreshToken = await AsyncStorage.getItem(STORAGE_KEY_REFRESH_TOKEN);

    if (!storedRefreshToken) {
      throw new Error('リフレッシュトークンが見つかりません');
    }

    const tokenResponse = await AuthSession.refreshAsync(
      {
        clientId: CONFIG.GOOGLE_CLIENT_ID,
        clientSecret: CONFIG.GOOGLE_CLIENT_SECRET,
        refreshToken: storedRefreshToken,
      },
      discovery
    );

    const { accessToken, refreshToken: newRefreshToken, expiresIn } = tokenResponse;

    // 新しいトークンを保存
    await saveTokens(accessToken, newRefreshToken || storedRefreshToken, expiresIn);

    return accessToken;
  } catch (error) {
    console.error('Token refresh error:', error);
    throw new Error('トークンの更新に失敗しました');
  }
};

/**
 * トークンを保存
 * @param {string} accessToken - アクセストークン
 * @param {string} refreshToken - リフレッシュトークン
 * @param {number} expiresIn - 有効期限（秒）
 * @returns {Promise<void>}
 */
const saveTokens = async (accessToken, refreshToken, expiresIn) => {
  try {
    const expiryTime = Date.now() + expiresIn * 1000;

    await AsyncStorage.multiSet([
      [STORAGE_KEY_ACCESS_TOKEN, accessToken],
      [STORAGE_KEY_REFRESH_TOKEN, refreshToken],
      [STORAGE_KEY_TOKEN_EXPIRY, expiryTime.toString()],
    ]);

    console.log('Tokens saved successfully');
  } catch (error) {
    console.error('Error saving tokens:', error);
    throw error;
  }
};

/**
 * ログイン状態をチェック
 * @returns {Promise<boolean>} ログインしているかどうか
 */
export const isLoggedIn = async () => {
  const accessToken = await getAccessToken();
  return accessToken !== null;
};
