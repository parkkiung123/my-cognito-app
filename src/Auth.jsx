import React, { useEffect, createContext, useContext, useState } from 'react';
import axios from 'axios'; // APIコールに使用

const AuthContext = createContext(null);

// JWTをデコードするヘルパー関数 (簡易版)
// 本番環境ではより堅牢なライブラリ (例: jwt-decode) の使用を推奨します
const decodeJwt = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(jsonPayload);
  } catch (e) {
    console.error("Failed to decode JWT:", e);
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [accessToken, setAccessToken] = useState(null);
  const [idToken, setIdToken] = useState(null); // IDトークンも保存
  const [userInfo, setUserInfo] = useState(null);
  const [loading, setLoading] = useState(true); // 認証状態の初期ロード

  useEffect(() => {
    const handleAuthCallback = () => {
      // URLのハッシュフラグメントからトークンを抽出
      const hash = window.location.hash.substring(1);
      const params = new URLSearchParams(hash);
      const receivedAccessToken = params.get('access_token');
      const receivedIdToken = params.get('id_token');

      if (receivedAccessToken && receivedIdToken) {
        // トークンをローカルストレージに保存
        localStorage.setItem('accessToken', receivedAccessToken);
        localStorage.setItem('idToken', receivedIdToken);

        setAccessToken(receivedAccessToken);
        setIdToken(receivedIdToken);

        // IDトークンをデコードしてユーザー情報を取得
        const decodedUserInfo = decodeJwt(receivedIdToken);
        if (decodedUserInfo) {
          setUserInfo(decodedUserInfo);
        }
        setIsAuthenticated(true);
        console.log('認証成功！トークンを保存しました。');

        // URLからハッシュを削除して画面をきれいに保つ
        window.history.replaceState({}, document.title, window.location.pathname);
      } else {
        // ハッシュにトークンがない場合、ローカルストレージにトークンがあるか確認
        const storedAccessToken = localStorage.getItem('accessToken');
        const storedIdToken = localStorage.getItem('idToken');
        if (storedAccessToken && storedIdToken) {
          setAccessToken(storedAccessToken);
          setIdToken(storedIdToken);
          const decodedUserInfo = decodeJwt(storedIdToken);
          if (decodedUserInfo) {
            setUserInfo(decodedUserInfo);
          }
          setIsAuthenticated(true);
        }
      }
      setLoading(false);
    };

    handleAuthCallback();
  }, []);

  const login = () => {
    // Cognito Hosted UIへのリダイレクトURLを構築
    // response_type=token を使用
    const cognitoUrl = `${import.meta.env.VITE_COGNITO_DOMAIN}/login?response_type=token&client_id=${import.meta.env.VITE_COGNITO_CLIENT_ID}&scope=openid+profile+email&redirect_uri=${encodeURIComponent(import.meta.env.VITE_REDIRECT_URI)}`;
    console.log('Cognito Hosted UIへリダイレクト:', cognitoUrl);
    window.location.href = cognitoUrl;
  };

  const logout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('idToken');
    setIsAuthenticated(false);
    setAccessToken(null);
    setIdToken(null);
    setUserInfo(null);

    // Cognitoのログアウトエンドポイントにリダイレクト
    const logoutUrl = `${import.meta.env.VITE_COGNITO_DOMAIN}/logout?client_id=${import.meta.env.VITE_COGNITO_CLIENT_ID}&logout_uri=${encodeURIComponent(import.meta.env.VITE_REDIRECT_URI)}`;
    window.location.href = logoutUrl;
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, accessToken, idToken, userInfo, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
