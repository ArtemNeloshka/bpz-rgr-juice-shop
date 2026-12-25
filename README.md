# РГР — Аудит захищеності OWASP Juice Shop (Варіант 1)

**Дисципліна:** Безпека програмного забезпечення
**Здобувач:** Бандура Артем, група ІП-32
**Варіант 1:** ціль — OWASP Juice Shop (Node.js); профіль аудиту — **контроль доступу та автентифікація**

> ⚠️ **Етичне й правове застереження.** Усі роботи виконуються **виключно над власною
> розгорнутою ціллю в ізольованому середовищі** без маршруту до зовнішньої мережі.
> Застосування засобів аудиту до сторонніх систем без письмового дозволу власника є
> неприпустимим (ст. 361–363-1 КК України).

---

## Структура репозиторію

```
.
├── README.md                 ← цей файл
├── deploy/
│   └── docker-compose.yml     ← ізольоване розгортання цілі (мережа internal)
├── tools/
│   ├── run-sast.sh            ← статичний аналіз (Semgrep)
│   ├── run-sca.sh             ← аналіз складу ПЗ (npm audit / OSV-Scanner)
│   ├── run-secrets.sh         ← сканування секретів (gitleaks)
│   └── semgrep-config.yml     ← набір правил
├── fixes/
│   ├── V1-sqli-login.md        ← виправлення + діфф
│   ├── V2-idor-basket.md
│   ├── V3-jwt.md
│   ├── V4-password-hash.md
│   ├── V5-rate-limit.md
│   └── V6-admin-access.md
└── tests/
    ├── package.json
    ├── regression.config.js
    └── specs/
        ├── v1_sqli_login.test.js
        ├── v2_idor_basket.test.js
        ├── v3_jwt_forgery.test.js
        ├── v4_password_hash.test.js
        ├── v5_rate_limit.test.js
        └── v6_admin_access.test.js
```

## Крок 1. Розгортання цілі (етап 1 РГР)

```bash
cd deploy
docker compose up -d
# Ціль доступна локально на http://127.0.0.1:3000 (мережа без зовнішнього маршруту)
```

Переконайтеся, що контейнер **не має** виходу в інтернет: `docker compose` піднімає
мережу з `internal: true` для БД і публікує порт лише на `127.0.0.1`.

## Крок 2. Автоматизований аналіз (етап 2 РГР)

```bash
# SAST
./tools/run-sast.sh   > artifacts/sast-before.txt
# SCA
./tools/run-sca.sh    > artifacts/sca-before.json
# Секрети
./tools/run-secrets.sh > artifacts/secrets-before.txt
```

Збережіть вивід у `artifacts/*-before.*` — це докази «до» для звіту.

## Крок 3. Виправлення (етап 4 РГР)

Застосуйте патчі з `fixes/` до клону вихідного коду цілі (`git clone
https://github.com/juice-shop/juice-shop`). Кожен файл у `fixes/` містить:
опис дефекту, точне місце в коді, діфф виправлення й обґрунтування.

## Крок 4. Регресійні тести (етап 4 РГР)

```bash
cd tests
npm install
# Ціль має бути запущена на http://127.0.0.1:3000
npm test
```

Тести чорного ящика (frisby/jest) перевіряють, що кожна вразливість **закрита**.
До виправлення вони мають **падати** (демонструючи наявність дефекту), після —
**проходити**. Збережіть обидва прогони (`npm test` до і після) як докази «до/після».

## Крок 5. Повторний прогін і різниця «до/після»

```bash
./tools/run-sast.sh    > artifacts/sast-after.txt
./tools/run-sca.sh     > artifacts/sca-after.json
diff artifacts/sast-before.txt artifacts/sast-after.txt
```

## Здавання

У звіті вкажіть **хеш коміту**, що відповідає зданій роботі:

```bash
git rev-parse HEAD
```

Коміт має містити середовище розгортання, виправлення й регресійні тести.
