# V3 — Підробка JWT через слабкий/відомий ключ підпису

- **CWE:** CWE-347 (Improper Verification of Cryptographic Signature),
  супутнє CWE-798 (Use of Hard-coded Credentials)
- **CVSS 3.1:** `AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:N` = **9.1 (Critical)**
- **Місце:** `lib/insecurity.ts` — приватний ключ RSA вшито в код; перевірка токена
  припускає відомий алгоритм/ключ.

## Суть дефекту
Ключ підпису JWT є у відкритому коді, тож зловмисник підписує власний токен із
`email` адміністратора та отримує адмінський доступ. Також сервер не повинен
приймати токени з `alg=none` чи з непередбаченим алгоритмом.

## Виправлення
1. **Винести ключ із коду** у змінну середовища / секрет-сховище; у репозиторій
   ключ не комітити.
2. **Жорстко фіксувати алгоритм** перевірки й перевіряти `exp`, `aud`, `iss`.

```diff
--- a/lib/insecurity.ts
+++ b/lib/insecurity.ts
@@
-const privateKey = '-----BEGIN RSA PRIVATE KEY-----\n...вшито в код...'
+const privateKey = process.env.JWT_PRIVATE_KEY // із секрет-сховища, не з коду
+if (!privateKey) throw new Error('JWT_PRIVATE_KEY is not configured')
@@
-export const verify = (token: string) => token ? (jws.verify as any)(token, publicKey) : false
+export const verify = (token: string) => {
+  try {
+    jwt.verify(token, publicKey, {
+      algorithms: ['RS256'],      // лише очікуваний алгоритм; заборонити none/HS*
+      audience: 'juice-shop',
+      issuer: 'juice-shop'
+    })
+    return true
+  } catch { return false }
+}
```

Ротація ключа обов’язкова, бо попередній скомпрометовано самим фактом наявності
в коді/історії git.
