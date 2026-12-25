# V6 — Порушення контролю доступу до адміністративних функцій

- **CWE:** CWE-284 (Improper Access Control), супутнє CWE-285
- **CVSS 3.1:** `AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:N` = **8.1 (High)**
- **Місце:** адміністративні маршрути/дані (напр. `/rest/admin/*`, перегляд усіх
  замовлень, керування відгуками) без перевірки ролі.

## Суть дефекту
Функції, призначені лише для адміністратора, доступні звичайному автентифікованому
користувачеві, бо сервер перевіряє лише факт автентифікації, а не роль/повноваження
(відсутня авторизація «на боці сервера» для привілейованих дій).

## Виправлення — мідлвер перевірки ролі (deny-by-default)

```diff
--- a/lib/insecurity.ts
+++ b/lib/insecurity.ts
@@
+export function requireRole (role: string) {
+  return (req: Request, res: Response, next: NextFunction) => {
+    const user = authenticatedUsers.from(req)
+    if (!user || user.data?.role !== role) {
+      return res.status(403).json({ error: 'Forbidden' })
+    }
+    next()
+  }
+}
```

```diff
--- a/server.ts
+++ b/server.ts
@@
-app.get('/rest/admin/application-version', appVersion())
-app.use('/api/Users', ...)
+app.get('/rest/admin/application-version', security.requireRole('admin'), appVersion())
+app.use('/api/Users', security.requireRole('admin'), ...)   // перелік користувачів — лише адмін
```

Принцип: доступ без явного дозволу заборонено; кожна привілейована дія
перевіряє роль/повноваження на сервері незалежно від того, що показує UI.
