# V2 — Небезпечне пряме посилання на об’єкт (IDOR) до кошика іншого користувача

- **CWE:** CWE-639 (Authorization Bypass Through User-Controlled Key)
- **CVSS 3.1:** `AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:N` = **8.1 (High)**
- **Місце:** `routes/basket.ts` — доступ до кошика за `:id` без перевірки належності.

## Суть дефекту
Маршрут `GET /rest/basket/:id` повертає кошик за ідентифікатором з URL, не
перевіряючи, що цей кошик належить авторизованому користувачеві. Змінивши `:id`,
автентифікований користувач читає чужі кошики (порушення конфіденційності й
цілісності).

## Виправлення — перевірка належності ресурсу поточному користувачеві

```diff
--- a/routes/basket.ts
+++ b/routes/basket.ts
@@
 export function retrieveBasket () {
   return (req: Request, res: Response, next: NextFunction) => {
     const id = req.params.id
-    BasketModel.findOne({ where: { id }, include: [{ model: ProductModel, ... }] })
-      .then((basket) => { res.json(utils.queryResultToJson(basket)) })
+    // Авторизація: кошик має належати користувачеві з токена.
+    const user = security.authenticatedUsers.from(req)
+    BasketModel.findOne({ where: { id }, include: [{ model: ProductModel, ... }] })
+      .then((basket) => {
+        if (basket == null || String(basket.UserId) !== String(user?.data?.id)) {
+          return res.status(403).json({ error: 'Forbidden' })
+        }
+        res.json(utils.queryResultToJson(basket))
+      })
       .catch(next)
   }
 }
```

Той самий контроль додати до операцій зміни кошика (`PUT`, додавання позицій).
Принцип: рішення про доступ ухвалюється на сервері за особою з токена, а не за
значенням, яке контролює клієнт.
