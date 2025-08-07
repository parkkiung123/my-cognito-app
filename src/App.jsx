import React from 'react';
import { AuthProvider, useAuth } from './Auth';
import './App.css'; // ViteのデフォルトCSSをそのまま使います
import axios from 'axios'; // APIコールに使用

function Home() {
  const { isAuthenticated, accessToken, userInfo, login, logout, loading } = useAuth();
  
  // APIコールの関数
  const callProtectedApi = async () => {
    if (!accessToken) {
      alert("トークンがありません。ログインしてください。");
      return;
    }
    
    try {
      // API Gatewayのエンドポイントを直接呼び出す
      // Authorization ヘッダーにアクセストークンを Bearer スキームで含める
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/your-resource`, { // '/your-resource'はAPIのパスに置き換えてください
        headers: {
          'Authorization': `Bearer ${accessToken}`, 
        },
      });
      alert(`APIレスポンス: ${JSON.stringify(response.data, null, 2)}`);
      console.log('APIレスポンス:', response.data);
    } catch (error) {
      console.error('API呼び出しエラー:', error);
      alert(`API呼び出しエラー: ${error.message}`);
      // トークンが無効な場合 (例: 401 Unauthorized) はログアウトを促す
      if (error.response && error.response.status === 401) {
        alert("認証トークンが無効です。再度ログインしてください。");
        logout(); 
      }
    }
  };

  if (loading) {
    return (
      <div className="App">
        <header className="App-header">
          <p>認証状態を確認中...</p>
        </header>
      </div>
    );
  }

  return (
    <div className="App">
      <header className="App-header">
        <h1>Cognito Hosted UI (Implicit Grant) Demo</h1>
        {isAuthenticated ? (
          <div>
            <h2>ようこそ、{userInfo ? (userInfo.username || userInfo.email || userInfo.sub) : 'ユーザー'}さん！</h2>
            <p>認証済みです。</p>
            <button onClick={callProtectedApi} className="button">保護されたAPIを呼び出す</button>
            <button onClick={logout} className="button">ログアウト</button>
          </div>
        ) : (
          <div>
            <p>ログインしてください。</p>
            <button onClick={login} className="button">ログイン</button>
          </div>
        )}
      </header>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Home />
    </AuthProvider>
  );
}
