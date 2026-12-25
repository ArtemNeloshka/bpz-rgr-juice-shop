# V1 — SQL-ін’єкція в автентифікації (обхід входу)

- **CWE:** CWE-89 (SQL Injection), наслідок — CWE-287 (Improper Authentication)
- **CVSS 3.1:** `AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:N` = **9.1 (Critical)**
- **Місце:** `routes/login.ts` — запит на вхід будується конкатенацією рядка з email.

## Суть дефекту
Email користувача підставляється в текст SQL-запиту як його синтаксична частина.
Введення `' OR 1=1--` у поле email робить умову WHERE завжди істинною й повертає
першого користувача таблиці (адміністратора), автентифікуючи зловмисника без пароля.

## Виправлення — параметризований запит (прив’язки, а не конкатенація)

```diff
--- a/routes/login.ts
+++ b/routes/login.ts
@@
-  models.sequelize.query(
-    `SELECT * FROM Users WHERE email = '${req.body.email || ''}' ` +
-    `AND password = '${security.hash(req.body.password || '')}' ` +
-    `AND deletedAt IS NULL`,
-    { model: UserModel, plain: true }
-  )
+  models.sequelize.query(
+    'SELECT * FROM Users WHERE email = $email ' +
+    'AND password = $password AND deletedAt IS NULL',
+    {
+      bind: {
+        email: req.body.email || '',
+        password: security.hash(req.body.password || '')
+      },
+      model: UserModel,
+      plain: true
+    }
+  )
```

Значення передаються окремо від тексту запиту через `bind` і ніколи не тлумачаться
як SQL-синтаксис. Додатково: валідація email на боці сервера (формат) і загальне
повідомлення про помилку входу без розкриття, що саме не збіглося.
