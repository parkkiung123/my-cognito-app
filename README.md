# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Implicit Grant フロー

承知いたしました。バックエンドを持たずに、React + Vite で Cognito の Implicit Grant フローを実装する方法をご案内します。

このフローでは、Cognito Hosted UI での認証後、アクセストークンとIDトークンが直接フロントエンドのURLハッシュに返されます。これにより、フロントエンドだけで認証トークンを取得し、APIリクエストに使用できるようになります。

Implicit Grant フローの概要
Implicit Grant フローは、シンプルにフロントエンドで認証を完結させたい場合に利用されます。

フロントエンド: response_type=token を指定して Cognito Hosted UI にユーザーをリダイレクトします。

Cognito Hosted UI: ユーザーがログインに成功すると、Cognito は URL のハッシュフラグメント (# 以降) に アクセストークン と IDトークン を直接含めてフロントエンドにリダイレクトします。

フロントエンド: JavaScript で URL のハッシュからこれらのトークンを抽出し、ローカルストレージなどに保存します。

フロントエンド: 保存した アクセストークン を API リクエストの Authorization ヘッダーに含めて API Gateway に送信します。

メリット:

バックエンドサーバーが不要なため、実装がシンプルになります。

デメリット（重要）:

セキュリティリスク: トークンがURLのハッシュフラグメントを介して公開されるため、ブラウザの履歴やリファラーヘッダーなどに漏洩するリスクがあります。

リフレッシュトークンがない: Implicit Grantではリフレッシュトークンが発行されません。アクセストークンが期限切れになると、ユーザーは再度ログインし直す必要があります。これはユーザー体験を損なう可能性があります。

## Authorization Code Grant with PKCE

推奨されるアプローチ: Authorization Code Grant with PKCE
現代のシングルページアプリケーション（SPA）やモバイルアプリでは、バックエンドサーバーを使用しない場合でも、よりセキュアな Authorization Code Grant with PKCE (Proof Key for Code Exchange) フローが推奨されます。

PKCEのメリット:

クライアントシークレットが不要: PKCEを使用すると、パブリッククライアント（フロントエンド）がクライアントシークレットを持たなくても、Authorization Code Grantフローのセキュリティを維持できます。

セキュリティの向上: 認証コードが中間者攻撃によって傍受されても、PKCEの仕組みにより、そのコードを悪用されるリスクが大幅に低減されます。

リフレッシュトークンの発行: リフレッシュトークンが発行されるため、ユーザーは一度ログインすれば、アクセストークンが期限切れになっても自動的に更新でき、再ログインの手間が省けます。

CognitoはPKCEをサポートしています。このフローを実装するには、aws-amplifyのようなライブラリを使用すると比較的容易です。

まとめ
バックエンドを持たずにフロントエンドでAPIリクエストをしたいというご要望は理解できますが、セキュリティと長期的な運用を考えると、以下の選択肢があります。

Implicit Grant (response_type=token): 最もシンプルな実装ですが、セキュリティリスクが高いため、機密性の低いAPIや学習目的以外では推奨されません。

Authorization Code Grant with PKCE: バックエンドが不要で、かつセキュリティも高い推奨される方法です。ただし、aws-amplifyなどのライブラリの導入や、PKCEの概念を理解する必要があります。

現在のreact-cognito-authのコードはAuthorization Code Grant (response_type=code) を使用しており、これはバックエンドサーバーを前提としています。もし「バックエンドを持たない」という要件が絶対であれば、Implicit Grantへの変更を検討するか、よりセキュアなPKCEフローの実装を検討することになります。