# SSO

Portal Single Sign-On terpusat untuk autentikasi aplikasi web, mobile, dan perangkat. Aplikasi ini menyediakan login berbasis session untuk portal administrasi, OAuth 2.0 dan OpenID Connect untuk aplikasi klien, multi-factor authentication, passkeys, pengelolaan pengguna, pengelolaan OAuth client, sesi aktif, serta audit log.

Nama aplikasi berasal dari `APP_NAME` di `.env` melalui `config('app.name')`. Nilai tersebut digunakan pada judul halaman, notifikasi, nama administrator awal, nama file ekspor, respons health check, serta default prefix cache/session ketika tidak dioverride.

## Daftar Isi

- [Fitur Utama](#fitur-utama)
- [Arsitektur dan Teknologi](#arsitektur-dan-teknologi)
- [Persyaratan Sistem](#persyaratan-sistem)
- [Instalasi Lokal](#instalasi-lokal)
- [Konfigurasi Environment](#konfigurasi-environment)
- [Akun Administrator Awal](#akun-administrator-awal)
- [Menjalankan Aplikasi](#menjalankan-aplikasi)
- [Modul Aplikasi](#modul-aplikasi)
- [Role dan Hak Akses](#role-dan-hak-akses)
- [Integrasi OAuth 2.0 dan OpenID Connect](#integrasi-oauth-20-dan-openid-connect)
- [Endpoint Utama](#endpoint-utama)
- [Audit dan Keamanan](#audit-dan-keamanan)
- [Model Data](#model-data)
- [Perintah Operasional](#perintah-operasional)
- [Testing dan Quality Check](#testing-dan-quality-check)
- [Deployment Production](#deployment-production)
- [Monitoring dan Health Check](#monitoring-dan-health-check)
- [Backup dan Pemulihan](#backup-dan-pemulihan)
- [Troubleshooting](#troubleshooting)
- [Keterbatasan Saat Ini](#keterbatasan-saat-ini)

## Fitur Utama

### Autentikasi pengguna

- Login email dan kata sandi dengan session Laravel.
- Login menggunakan passkey/WebAuthn.
- Verifikasi email sebelum mengakses portal.
- Reset dan perubahan kata sandi.
- Konfirmasi kata sandi untuk operasi sensitif.
- Two-factor authentication berbasis TOTP.
- Recovery codes untuk pemulihan 2FA.
- Pembatasan percobaan login, 2FA, passkey, dan pengiriman verifikasi.
- Penolakan login dan akses untuk akun yang ditangguhkan.

### Single Sign-On

- OAuth 2.0 Authorization Code Grant.
- Authorization Code dengan PKCE untuk mobile dan public client.
- Refresh token.
- OpenID Connect discovery, ID token, JWKS, dan UserInfo.
- Device Authorization Grant untuk perangkat yang tidak memiliki browser nyaman.
- Consent screen OAuth dan device authorization berbasis Inertia.
- Confidential client dan public client.
- Rotasi client secret dengan konfirmasi kata sandi.
- Revoke dan reaktivasi OAuth client.

### Administrasi

- Dashboard metrik aplikasi, pengguna, dan aktivitas login 24 jam.
- Registrasi dan konfigurasi aplikasi SSO.
- Filter, sorting, pagination, pemilihan kolom, dan state tabel melalui URL.
- Seleksi baris lintas halaman dan ekspor CSV sesuai filter atau pilihan.
- Undangan pengguna melalui email reset kata sandi.
- Pengelolaan role, status, locale, dan timezone pengguna.
- Pengelolaan passkey, 2FA, profil, kata sandi, serta sesi aktif.
- Audit log terfilter berdasarkan aksi, aktor, IP, dan rentang tanggal.

## Arsitektur dan Teknologi

| Area            | Teknologi                          |
| --------------- | ---------------------------------- |
| Backend         | PHP 8.4, Laravel 13                |
| Portal SPA      | React 19, TypeScript, Inertia.js 3 |
| Styling         | Tailwind CSS 4                     |
| Bundler         | Vite 8                             |
| Authentication  | Laravel Fortify                    |
| OAuth 2.0       | Laravel Passport 13                |
| OpenID Connect  | `jeremy379/laravel-openid-connect` |
| Passkeys        | Laravel Passkeys                   |
| Typed routes    | Laravel Wayfinder                  |
| Database        | MySQL                              |
| Testing         | Pest 5                             |
| Static analysis | Larastan/PHPStan dan TypeScript    |
| Formatting      | Laravel Pint dan Prettier          |

Alur request utama:

```text
Browser / Mobile / Device
        |
        v
Laravel Routes + Middleware
        |
        +--> Fortify: login, password, verifikasi, 2FA, passkey
        +--> Passport: authorize, token, refresh token, device flow
        +--> OpenID Connect: discovery, JWKS, UserInfo, ID token
        +--> Inertia Controllers: dashboard dan administrasi
        |
        v
MySQL: users, sessions, applications, OAuth tokens, audit events
```

## Persyaratan Sistem

- PHP 8.4 dengan extension yang dibutuhkan Laravel dan driver MySQL.
- Composer 2.
- Node.js 22 dan npm 11 direkomendasikan sesuai environment pengembangan saat ini.
- MySQL 8 atau database MySQL-compatible.
- HTTPS untuk production, passkey, dan OpenID Connect.
- Web server seperti Nginx, Apache, Laravel Herd, atau Laravel Cloud.
- Process manager untuk queue worker dan Inertia SSR di production, misalnya Supervisor atau systemd.

## Instalasi Lokal

### 1. Instal dependency

```bash
composer install
npm install
```

### 2. Buat file environment

```bash
cp .env.example .env
php artisan key:generate
```

Atur minimal konfigurasi berikut:

```dotenv
APP_NAME="SSO"
APP_ENV=local
APP_DEBUG=true
APP_URL=https://sso.test

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=sso
DB_USERNAME=root
DB_PASSWORD=
```

### 3. Siapkan database

```bash
php artisan migrate --seed
```

Seeder membuat administrator awal dan data contoh aplikasi jika tabel aplikasi masih kosong.

### 4. Buat key OAuth Passport

```bash
php artisan passport:keys
```

Key disimpan sebagai `storage/oauth-private.key` dan `storage/oauth-public.key`. File tersebut diabaikan Git dan harus dijaga seperti secret.

Jangan menjalankan `passport:keys --force` pada production yang sudah aktif kecuali memang sedang melakukan rotasi key terencana. Mengganti key dapat membuat token yang sudah diterbitkan tidak lagi valid.

### 5. Gunakan HTTPS lokal dengan Laravel Herd

```bash
herd secure sso.test
```

Pastikan:

```dotenv
APP_URL=https://sso.test
OPENID_FORCE_HTTPS=false
```

`vite.config.ts` menggunakan `detectTls: true`, sehingga Vite akan menggunakan sertifikat Herd dan menulis URL HTTPS ke `public/hot`.

### 6. Jalankan aplikasi

Pilihan lengkap:

```bash
composer run dev
```

Atau jalankan Vite saja jika Laravel telah dilayani oleh Herd:

```bash
npm run dev
```

Buka `https://sso.test`.

## Konfigurasi Environment

### Aplikasi

| Variable              | Contoh                    | Keterangan                                           |
| --------------------- | ------------------------- | ---------------------------------------------------- |
| `APP_NAME`            | `SSO`                     | Nama/branding aplikasi melalui `config('app.name')`. |
| `APP_ENV`             | `local` / `production`    | Environment aplikasi.                                |
| `APP_KEY`             | `base64:...`              | Key enkripsi Laravel. Wajib unik dan rahasia.        |
| `APP_DEBUG`           | `false`                   | Harus `false` di production.                         |
| `APP_URL`             | `https://sso.example.com` | Issuer dan URL utama yang digunakan aplikasi.        |
| `APP_LOCALE`          | `id`                      | Locale default.                                      |
| `APP_FALLBACK_LOCALE` | `en`                      | Locale fallback.                                     |

Konfigurasi server saat ini menggunakan UTC sebagai timezone internal. Timezone masing-masing pengguna disimpan pada kolom `users.timezone` dan ditampilkan pada profil. `APP_TIMEZONE` tersedia di `.env.example`, tetapi `config/app.php` saat ini menetapkan timezone aplikasi ke UTC.

### Database

| Variable                     | Keterangan                                        |
| ---------------------------- | ------------------------------------------------- |
| `DB_CONNECTION`              | Driver database, default project adalah `mysql`.  |
| `DB_HOST`, `DB_PORT`         | Alamat dan port database.                         |
| `DB_DATABASE`                | Nama database SSO.                                |
| `DB_USERNAME`, `DB_PASSWORD` | Kredensial database.                              |
| `MYSQL_ATTR_SSL_CA`          | CA certificate jika koneksi MySQL mewajibkan TLS. |

### Session dan cookie

| Variable                | Rekomendasi production                                      |
| ----------------------- | ----------------------------------------------------------- |
| `SESSION_DRIVER`        | `database`                                                  |
| `SESSION_LIFETIME`      | Sesuaikan kebijakan organisasi, default 120 menit.          |
| `SESSION_ENCRYPT`       | `true`                                                      |
| `SESSION_COOKIE`        | Nama unik, misalnya `sso_session`.                          |
| `SESSION_SECURE_COOKIE` | `true`                                                      |
| `SESSION_HTTP_ONLY`     | `true`                                                      |
| `SESSION_SAME_SITE`     | `lax` untuk alur OAuth redirect umum.                       |
| `SESSION_DOMAIN`        | `null`, kecuali memang perlu berbagi cookie pada subdomain. |

### OAuth dan OpenID Connect

| Variable               | Keterangan                                              |
| ---------------------- | ------------------------------------------------------- |
| `OPENID_FORCE_HTTPS`   | Gunakan `true` di production.                           |
| `PASSPORT_PRIVATE_KEY` | Opsional: isi private key Passport dari secret manager. |
| `PASSPORT_PUBLIC_KEY`  | Opsional: isi public key Passport dari secret manager.  |
| `PASSPORT_CONNECTION`  | Opsional: koneksi database khusus Passport.             |

Gunakan salah satu metode berikut untuk key Passport:

1. File `storage/oauth-private.key` dan `storage/oauth-public.key`; atau
2. `PASSPORT_PRIVATE_KEY` dan `PASSPORT_PUBLIC_KEY` dari secret manager.

Jangan menyimpan key atau client secret di repository.

### Administrator demo

| Variable              | Keterangan                                                         |
| --------------------- | ------------------------------------------------------------------ |
| `DEMO_ADMIN_EMAIL`    | Email administrator yang dibuat/diperbarui oleh seeder.            |
| `DEMO_ADMIN_PASSWORD` | Password yang digunakan factory saat administrator pertama dibuat. |

Kredensial demo hanya ditampilkan pada halaman login ketika `APP_ENV=local`. Ganti nilai default sebelum menjalankan seeder di environment yang dapat diakses orang lain.

### Cache, queue, mail, dan log

| Variable            | Keterangan                                                                           |
| ------------------- | ------------------------------------------------------------------------------------ |
| `CACHE_STORE`       | Default project menggunakan database. Redis direkomendasikan untuk skala horizontal. |
| `QUEUE_CONNECTION`  | Default project menggunakan database.                                                |
| `MAIL_MAILER`       | Gunakan provider email production agar undangan dan reset password terkirim.         |
| `MAIL_FROM_ADDRESS` | Alamat pengirim email sistem.                                                        |
| `MAIL_FROM_NAME`    | Secara default mengikuti `APP_NAME`.                                                 |
| `LOG_CHANNEL`       | Channel log Laravel.                                                                 |
| `LOG_LEVEL`         | Gunakan `warning` atau `error` sesuai kebutuhan production.                          |

## Akun Administrator Awal

Jalankan:

```bash
php artisan migrate --seed
```

Seeder membaca:

```dotenv
DEMO_ADMIN_EMAIL=admin@sso.local
DEMO_ADMIN_PASSWORD=password
```

Administrator awal:

- Memiliki role `super_admin`.
- Berstatus aktif.
- Email langsung dianggap terverifikasi.
- Namanya mengikuti `Administrator {APP_NAME}`.

Segera ubah password default setelah login pertama. Untuk production, gunakan password acak yang kuat melalui secret manager atau buat administrator melalui proses provisioning yang aman.

## Menjalankan Aplikasi

### Development penuh

```bash
composer run dev
```

### Frontend Vite saja

```bash
npm run dev
```

### Build frontend client

```bash
npm run build
```

### Build client dan SSR

```bash
npm run build:ssr
```

Inertia SSR otomatis ditangani plugin Vite selama development. Di production, build bundle SSR dan jalankan proses `php artisan inertia:start-ssr`.

## Modul Aplikasi

### Dashboard

Menampilkan:

- Total aplikasi terdaftar dan aplikasi aktif.
- Total pengguna direktori.
- Login berhasil dan gagal dalam 24 jam.
- Success rate autentikasi.
- Enam aplikasi dengan traffic login tertinggi.
- Lima aplikasi yang paling baru digunakan.
- Ringkasan kesiapan keamanan.

Nilai traffic dan uptime berasal dari kolom agregat pada `sso_applications`.

### Aplikasi SSO

Kemampuan modul:

- Registrasi aplikasi web atau mobile.
- Protokol registrasi `oidc` atau `oauth2`.
- Environment `production`, `staging`, atau `development`.
- Public client untuk aplikasi yang tidak dapat menyimpan secret dengan aman.
- Confidential client untuk backend/server yang dapat menyimpan secret.
- Satu sampai sepuluh redirect URI HTTP/HTTPS.
- Pemilihan scope yang diperbolehkan.
- Device flow opsional.
- Sinkronisasi otomatis ke tabel OAuth client Passport.
- Rotasi secret untuk confidential client setelah konfirmasi password.
- Revoke dan reaktivasi client.
- Generator prompt AI berisi konfigurasi dan panduan integrasi aman untuk aplikasi klien.
- Pencarian, filter, sorting, pagination 5–100 baris, dan visibilitas kolom.
- State tabel tersimpan pada query string sehingga URL dapat dibagikan.
- Seleksi eksplisit atau seluruh hasil lintas halaman.
- Ekspor CSV mengikuti filter dan pilihan baris.

Client secret hanya ditampilkan ketika dibuat atau dirotasi. Simpan segera ke secret manager aplikasi klien.

### Pengguna

- Pencarian berdasarkan nama atau email.
- Filter role dan status.
- Sorting serta pagination.
- Undangan pengguna tanpa self-registration publik.
- Email undangan menggunakan mekanisme reset password Laravel.
- Perubahan nama, role, status, locale, dan timezone.
- Penangguhan akun menghapus seluruh session dan mencabut access/refresh token.
- Sistem selalu mempertahankan minimal satu super administrator aktif.
- Administrator biasa tidak dapat mengubah super administrator.

### Keamanan Akun

Setiap pengguna dapat:

- Memperbarui profil.
- Mengubah kata sandi.
- Mengaktifkan, mengonfirmasi, atau menonaktifkan TOTP 2FA.
- Melihat dan membuat ulang recovery codes.
- Mendaftarkan dan menghapus passkey.
- Melihat IP, user agent, dan waktu aktivitas seluruh session.
- Mengakhiri session tertentu, termasuk session saat ini.

### Audit Log

Audit log mendukung:

- Pencarian aksi, aktor, email, dan IP.
- Filter berdasarkan jenis aksi dan aktor.
- Filter tanggal awal dan akhir.
- Sorting serta pagination.
- Request ID untuk korelasi dengan application log atau reverse proxy.
- Metadata JSON untuk detail perubahan.

## Role dan Hak Akses

| Kemampuan                        | Super Admin | Admin | Auditor | User  |
| -------------------------------- | :---------: | :---: | :-----: | :---: |
| Dashboard                        |     Ya      |  Ya   |   Ya    |  Ya   |
| Melihat dan mengekspor aplikasi  |     Ya      |  Ya   |   Ya    |  Ya   |
| Membuat/mengubah/revoke aplikasi |     Ya      |  Ya   |  Tidak  | Tidak |
| Melihat daftar pengguna          |     Ya      |  Ya   |  Tidak  | Tidak |
| Mengundang dan mengubah pengguna |     Ya      |  Ya   |  Tidak  | Tidak |
| Mengubah super administrator     |     Ya      | Tidak |  Tidak  | Tidak |
| Melihat audit log                |     Ya      |  Ya   |   Ya    | Tidak |
| Mengelola keamanan akun sendiri  |     Ya      |  Ya   |   Ya    |  Ya   |

Semua halaman portal yang dilindungi membutuhkan:

- Session terautentikasi.
- Akun berstatus aktif.
- Email terverifikasi.

## Integrasi OAuth 2.0 dan OpenID Connect

### Memilih jenis client

| Jenis aplikasi          | Client type    | Grant yang disarankan              |
| ----------------------- | -------------- | ---------------------------------- |
| Web dengan backend aman | `confidential` | Authorization Code + client secret |
| SPA atau mobile         | `public`       | Authorization Code + PKCE          |
| CLI, TV, IoT            | `public`       | Device Authorization Grant         |

Jangan menanam client secret ke aplikasi mobile, JavaScript frontend, atau binary publik. Gunakan public client dan PKCE.

### Endpoint discovery

Client OpenID Connect sebaiknya membaca metadata dari:

```text
https://sso.example.com/.well-known/openid-configuration
```

Dokumen discovery menyediakan issuer, authorization endpoint, token endpoint, JWKS URI, UserInfo endpoint, grant type, response type, dan scope yang didukung.

### Authorization Code untuk confidential client

1. Arahkan browser pengguna ke:

```text
https://sso.example.com/oauth/authorize
  ?client_id=CLIENT_ID
  &redirect_uri=https%3A%2F%2Fclient.example.com%2Fauth%2Fcallback
  &response_type=code
  &scope=openid%20profile%20email%20roles
  &state=RANDOM_STATE
  &nonce=RANDOM_NONCE
```

2. Validasi `state` pada callback untuk mencegah CSRF/login injection.

3. Tukarkan authorization code dari backend:

```bash
curl --request POST 'https://sso.example.com/oauth/token' \
    --header 'Accept: application/json' \
    --data-urlencode 'grant_type=authorization_code' \
    --data-urlencode 'client_id=CLIENT_ID' \
    --data-urlencode 'client_secret=CLIENT_SECRET' \
    --data-urlencode 'redirect_uri=https://client.example.com/auth/callback' \
    --data-urlencode 'code=AUTHORIZATION_CODE'
```

4. Validasi ID token menggunakan key dari `/oauth/jwks`. Periksa minimal signature, `iss`, `aud`, `exp`, dan `nonce` jika digunakan.

### Authorization Code dengan PKCE

1. Buat `code_verifier` acak dengan entropi tinggi.
2. Buat `code_challenge` menggunakan SHA-256 dan base64url tanpa padding.
3. Tambahkan parameter berikut ke authorization request:

```text
code_challenge=GENERATED_CHALLENGE
code_challenge_method=S256
```

4. Tukarkan code tanpa client secret:

```bash
curl --request POST 'https://sso.example.com/oauth/token' \
    --header 'Accept: application/json' \
    --data-urlencode 'grant_type=authorization_code' \
    --data-urlencode 'client_id=CLIENT_ID' \
    --data-urlencode 'redirect_uri=myapp://oauth/callback' \
    --data-urlencode 'code=AUTHORIZATION_CODE' \
    --data-urlencode 'code_verifier=ORIGINAL_CODE_VERIFIER'
```

Gunakan library OAuth/OIDC resmi pada platform klien. Jangan mengimplementasikan validasi JWT, PKCE, atau penyimpanan token secara manual jika library yang terawat tersedia.

### Refresh token

```bash
curl --request POST 'https://sso.example.com/oauth/token' \
    --header 'Accept: application/json' \
    --data-urlencode 'grant_type=refresh_token' \
    --data-urlencode 'refresh_token=REFRESH_TOKEN' \
    --data-urlencode 'client_id=CLIENT_ID' \
    --data-urlencode 'client_secret=CLIENT_SECRET'
```

Untuk public client, jangan kirim `client_secret`.

### Device Authorization Grant

1. Perangkat meminta device code:

```bash
curl --request POST 'https://sso.example.com/oauth/device/code' \
    --header 'Accept: application/json' \
    --data-urlencode 'client_id=CLIENT_ID' \
    --data-urlencode 'scope=openid profile email'
```

2. Tampilkan `user_code` dan arahkan pengguna ke `verification_uri` dari respons.
3. Perangkat melakukan polling token endpoint menggunakan grant type device code:

```bash
curl --request POST 'https://sso.example.com/oauth/token' \
    --header 'Accept: application/json' \
    --data-urlencode 'grant_type=urn:ietf:params:oauth:grant-type:device_code' \
    --data-urlencode 'device_code=DEVICE_CODE' \
    --data-urlencode 'client_id=CLIENT_ID'
```

Ikuti nilai `interval` dan tangani respons `authorization_pending`, `slow_down`, `access_denied`, serta `expired_token`.

### UserInfo dan profil API

Gunakan bearer token:

```bash
curl 'https://sso.example.com/oauth/userinfo' \
    --header 'Authorization: Bearer ACCESS_TOKEN' \
    --header 'Accept: application/json'
```

Endpoint profil khusus aplikasi juga tersedia:

```bash
curl 'https://sso.example.com/api/me' \
    --header 'Authorization: Bearer ACCESS_TOKEN' \
    --header 'Accept: application/json'
```

`/api/me` membutuhkan setidaknya salah satu scope `openid`, `profile`, `email`, atau `roles`, dan mengembalikan:

```json
{
    "sub": "1",
    "name": "Nama Pengguna",
    "email": "user@example.com",
    "email_verified": true,
    "role": "user",
    "locale": "id",
    "zoneinfo": "Asia/Jayapura"
}
```

### Scope yang dapat digunakan saat registrasi aplikasi

| Scope           | Keterangan                                                    |
| --------------- | ------------------------------------------------------------- |
| `openid`        | Mengaktifkan alur OpenID Connect dan ID token.                |
| `profile`       | Nama, username, locale, timezone, dan waktu pembaruan profil. |
| `email`         | Email dan status verifikasi email.                            |
| `roles`         | Role aplikasi SSO.                                            |
| `apps:read`     | Disiapkan untuk akses metadata aplikasi.                      |
| `sessions:read` | Disiapkan untuk akses metadata session.                       |

Scope `phone` dan `address` dideklarasikan pada konfigurasi OpenID provider, tetapi belum tersedia pada form registrasi aplikasi dan belum memiliki data claim pada model pengguna. Perlakukan keduanya sebagai reserved scope.

### Masa berlaku token

| Token                 | Masa berlaku |
| --------------------- | ------------ |
| Access token          | 15 menit     |
| Refresh token         | 30 hari      |
| Personal access token | 90 hari      |

### Sinkronisasi aplikasi lama ke Passport

Untuk membuat OAuth client pada aplikasi yang belum memiliki relasi Passport:

```bash
php artisan app:sync-sso-clients --no-interaction
```

Untuk menyinkronkan ulang seluruh client:

```bash
php artisan app:sync-sso-clients --force --no-interaction
```

Perintah akan menampilkan secret satu kali untuk confidential client baru. Simpan output secara aman dan hindari menjalankannya pada terminal yang direkam tanpa proteksi.

## Endpoint Utama

### Portal dan operasional

| Method | Path            | Fungsi                              |
| ------ | --------------- | ----------------------------------- |
| `GET`  | `/`             | Redirect ke login atau dashboard.   |
| `GET`  | `/dashboard`    | Dashboard portal.                   |
| `GET`  | `/applications` | Daftar aplikasi SSO.                |
| `GET`  | `/users`        | Pengelolaan pengguna.               |
| `GET`  | `/security`     | Keamanan akun pengguna.             |
| `GET`  | `/audit`        | Audit log.                          |
| `GET`  | `/health`       | Health check aplikasi dan database. |
| `GET`  | `/up`           | Health endpoint bawaan Laravel.     |

### OAuth dan OpenID Connect

| Method | Path                                | Fungsi                                |
| ------ | ----------------------------------- | ------------------------------------- |
| `GET`  | `/.well-known/openid-configuration` | OpenID discovery.                     |
| `GET`  | `/oauth/authorize`                  | Authorization request dan consent.    |
| `POST` | `/oauth/token`                      | Token exchange dan refresh.           |
| `POST` | `/oauth/device/code`                | Meminta device code.                  |
| `GET`  | `/oauth/device`                     | Form input user code.                 |
| `GET`  | `/oauth/device/authorize`           | Persetujuan device authorization.     |
| `GET`  | `/oauth/jwks`                       | Public JSON Web Key Set.              |
| `GET`  | `/oauth/userinfo`                   | OpenID UserInfo.                      |
| `GET`  | `/api/me`                           | Profil ringkas berbasis bearer token. |

Gunakan discovery document sebagai sumber endpoint pada aplikasi klien agar URL tidak di-hardcode satu per satu.

## Audit dan Keamanan

### Event yang dicatat

- `auth.login`
- `auth.failed`
- `auth.logout`
- `auth.lockout`
- `auth.password_reset`
- `auth.password_updated`
- `auth.email_verified`
- `auth.two_factor_enabled`
- `auth.two_factor_confirmed`
- `auth.two_factor_disabled`
- `auth.recovery_codes_regenerated`
- `auth.passkey_registered`
- `auth.passkey_deleted`
- `auth.passkey_verified`
- `application.created`
- `application.updated`
- `application.secret_rotated`
- `application.revoked`
- `application.reactivated`
- `user.invited`
- `user.updated`
- `session.revoked`

Setiap event dapat menyimpan actor, target, IP address, user agent, request ID, timestamp, dan metadata JSON.

### Proteksi aplikasi

- CSRF protection pada portal berbasis session.
- Session ID diregenerasi setelah login.
- Session payload dienkripsi ketika `SESSION_ENCRYPT=true`.
- Password di-hash oleh Laravel.
- Password production minimal 12 karakter, mixed case, angka, simbol, dan diperiksa terhadap password bocor.
- Rate limit login 5 kali per menit per email/IP.
- Rate limit challenge 2FA 5 kali per menit.
- Rate limit passkey 10 kali per menit per credential/session dan IP.
- Rate limit pengiriman verifikasi email 6 kali per menit.
- Akun suspended ditolak dan session/token dicabut ketika status diubah.
- Security headers: CSP, HSTS pada HTTPS, `X-Frame-Options: DENY`, `X-Content-Type-Options`, Referrer Policy, dan Permissions Policy.
- Request ID UUID untuk korelasi request.
- Operasi destructive database dilarang otomatis ketika aplikasi berjalan pada production.
- Laravel model strict mode aktif di luar production untuk mendeteksi kesalahan development.

## Model Data

Tabel domain utama:

| Tabel                                | Fungsi                                                             |
| ------------------------------------ | ------------------------------------------------------------------ |
| `users`                              | Identitas, role, status, preferensi, password, dan metadata login. |
| `sso_applications`                   | Registry aplikasi, redirect URI, scope, owner, status, dan metrik. |
| `passkeys`                           | Credential WebAuthn pengguna.                                      |
| `sessions`                           | Session browser aktif.                                             |
| `audit_events`                       | Jejak aktivitas keamanan dan administrasi.                         |
| `oauth_clients`                      | OAuth client Passport.                                             |
| `oauth_auth_codes`                   | Authorization code sementara.                                      |
| `oauth_access_tokens`                | Access token.                                                      |
| `oauth_refresh_tokens`               | Refresh token.                                                     |
| `oauth_device_codes`                 | Device authorization code.                                         |
| `password_reset_tokens`              | Token reset password.                                              |
| `jobs`, `failed_jobs`, `job_batches` | Infrastruktur queue.                                               |
| `cache`, `cache_locks`               | Cache dan distributed lock berbasis database.                      |

Relasi penting:

- Satu `SsoApplication` berelasi dengan satu Passport `oauth_client`.
- Satu pengguna dapat memiliki banyak passkey, access token, audit event, dan session.
- `sso_applications` menggunakan soft delete.

## Perintah Operasional

### Artisan

```bash
# Lihat route
php artisan route:list

# Migrasi database
php artisan migrate --force

# Sinkronisasi OAuth client
php artisan app:sync-sso-clients --force --no-interaction

# Hapus token revoked dan expired
php artisan passport:purge --hours=24

# Jalankan queue worker
php artisan queue:work --sleep=3 --tries=3 --timeout=90

# Jalankan scheduler lokal
php artisan schedule:work

# Jalankan Inertia SSR production
php artisan inertia:start-ssr

# Cache konfigurasi, route, event, dan view
php artisan optimize

# Hapus cache optimasi
php artisan optimize:clear
```

### NPM

```bash
npm run dev
npm run build
npm run build:ssr
npm run lint
npm run lint:check
npm run format
npm run format:check
npm run types:check
```

### Composer

```bash
composer run setup
composer run dev
composer run lint
composer run lint:check
composer run types:check
composer run test
composer run ci:check
```

`composer run setup` memasang dependency, membuat `.env` bila belum ada, membuat `APP_KEY`, menjalankan migrasi, memasang dependency frontend, dan membangun frontend. Perintah tersebut tidak menjalankan seeder dan tidak membuat key Passport; jalankan keduanya secara eksplisit jika diperlukan.

## Testing dan Quality Check

### Seluruh suite backend

```bash
php artisan test --compact
```

### Test tertentu

```bash
php artisan test --compact --filter=OAuthFlowTest
```

### Pemeriksaan PHP lengkap

```bash
composer run test
```

### Pemeriksaan frontend

```bash
npm run lint:check
npm run format:check
npm run types:check
npm run build
```

### Pemeriksaan CI gabungan

```bash
composer run ci:check
```

Test yang tersedia mencakup:

- Login, logout, dan kredensial tidak valid.
- Penolakan akun suspended.
- Reset password.
- OpenID discovery dan API profil berscope.
- Registrasi aplikasi dan sinkronisasi Passport client.
- Filter serta ekspor CSV aplikasi.
- Undangan dan pengelolaan pengguna.
- Proteksi super administrator terakhir.
- Security settings dan session.
- Akses audit berdasarkan role.
- Dashboard dan middleware autentikasi.

## Deployment Production

### 1. Siapkan environment

Gunakan nilai berikut sebagai baseline:

```dotenv
APP_NAME="SSO"
APP_ENV=production
APP_DEBUG=false
APP_URL=https://sso.example.com
OPENID_FORCE_HTTPS=true

SESSION_DRIVER=database
SESSION_ENCRYPT=true
SESSION_SECURE_COOKIE=true
SESSION_SAME_SITE=lax

CACHE_STORE=redis
QUEUE_CONNECTION=redis
LOG_LEVEL=warning
```

Gunakan kredensial database, Redis, email, dan secret yang berasal dari secret manager platform deployment.

### 2. Instal dependency dan build

```bash
composer install --no-dev --prefer-dist --optimize-autoloader --no-interaction
npm ci
npm run build:ssr
```

### 3. Migrasi dan optimasi

```bash
php artisan migrate --force
php artisan optimize
```

Jika ini deployment pertama, buat key Passport atau inject dari secret manager:

```bash
php artisan passport:keys
```

Pastikan `APP_KEY` dan key Passport konsisten di seluruh instance aplikasi. Jangan membuat key baru pada setiap deployment.

### 4. Jalankan proses jangka panjang

Minimal proses production:

```bash
php artisan queue:work --sleep=3 --tries=3 --timeout=90
php artisan inertia:start-ssr
```

Gunakan Supervisor/systemd agar kedua proses otomatis dimulai ulang setelah crash atau deployment.

Restart worker setelah deployment:

```bash
php artisan queue:restart
```

### 5. Jalankan scheduler

Cron Linux:

```cron
* * * * * cd /var/www/sso && php artisan schedule:run >> /dev/null 2>&1
```

Schedule aplikasi saat ini:

| Jadwal      | Perintah                                                        |
| ----------- | --------------------------------------------------------------- |
| Setiap jam  | `passport:purge --hours=24`                                     |
| Setiap hari | `auth:clear-resets`                                             |
| Setiap hari | `queue:prune-batches --hours=48 --unfinished=72 --cancelled=72` |
| Setiap hari | `queue:prune-failed --hours=168`                                |

### 6. Deployment atomik yang disarankan

```bash
php artisan down --retry=60
php artisan migrate --force
php artisan optimize
php artisan queue:restart
php artisan up
```

Untuk arsitektur multi-instance, gunakan load balancer health check, shared Redis/cache, shared database, shared secret, dan maintenance driver berbasis cache.

### Checklist production

- `APP_DEBUG=false`.
- Semua endpoint menggunakan HTTPS valid.
- `OPENID_FORCE_HTTPS=true`.
- `SESSION_SECURE_COOKIE=true`.
- `APP_KEY` tersimpan aman dan dibackup.
- Private key Passport hanya dapat dibaca user service.
- Client secret disimpan pada secret manager aplikasi klien.
- Database menggunakan backup terenkripsi dan point-in-time recovery bila tersedia.
- Queue worker, scheduler, dan SSR dimonitor.
- Mail provider production telah diuji.
- Reverse proxy meneruskan header HTTPS secara benar.
- Health endpoint dipantau.
- Log tidak merekam password, token, private key, atau client secret.
- Administrator awal telah mengganti password default dan mengaktifkan MFA/passkey.

## Monitoring dan Health Check

### Health aplikasi dan database

```text
GET /health
```

Respons sehat:

```json
{
    "status": "ok",
    "service": "SSO",
    "timestamp": "2026-08-11T00:00:00+00:00"
}
```

Jika database tidak dapat diakses, endpoint mengembalikan HTTP `503` dengan status `unavailable`.

### Health framework

```text
GET /up
```

Gunakan `/health` untuk pemeriksaan konektivitas database dan `/up` untuk pemeriksaan dasar proses Laravel.

Metrik minimum yang disarankan:

- Latency dan error rate `/oauth/authorize`, `/oauth/token`, `/oauth/userinfo`, dan `/api/me`.
- Jumlah login gagal dan lockout.
- Queue depth dan failed jobs.
- Database connection saturation.
- HTTP 419, 401, 403, 429, dan 5xx.
- Waktu kedaluwarsa sertifikat TLS.
- Penggunaan disk log dan backup.

## Backup dan Pemulihan

Backup minimum harus mencakup:

- Database MySQL.
- `APP_KEY`.
- Passport private/public key.
- Secret environment dan konfigurasi deployment.

Tanpa `APP_KEY`, data terenkripsi dan session tidak dapat dipulihkan. Tanpa private key Passport yang sama, continuity penerbitan dan validasi token akan terganggu.

Uji proses restore secara berkala pada environment terisolasi. Setelah rotasi atau compromise:

1. Cabut OAuth client atau token yang terdampak.
2. Rotasi client secret terkait.
3. Rotasi key hanya dengan rencana invalidasi token.
4. Audit event dan application log menggunakan request ID.
5. Informasikan aplikasi klien mengenai perubahan endpoint/key bila diperlukan.

## Troubleshooting

### CSS tidak termuat ketika `npm run dev`

Gejala:

- Aplikasi dibuka melalui HTTPS.
- `public/hot` menunjuk ke `http://localhost:5173` atau `http://[::1]:5173`.
- CSS kembali normal setelah Vite dihentikan karena Laravel memakai `public/build`.

Penyebabnya adalah mixed content: halaman HTTPS mencoba memuat aset Vite melalui HTTP.

Solusi:

```bash
herd secure sso.test
```

Pastikan `vite.config.ts` memiliki:

```ts
laravel({
    input: ['resources/css/app.css', 'resources/js/app.tsx'],
    refresh: true,
    detectTls: true,
});
```

Restart Vite:

```bash
npm run dev
```

`public/hot` harus berisi URL seperti:

```text
https://sso.test:5173
```

Lakukan hard refresh browser dengan `Cmd+Shift+R` atau `Ctrl+Shift+R`.

### `document is not defined` saat Inertia SSR

Jangan membaca `document`, `window`, `navigator`, atau API browser lain pada top-level module yang dievaluasi SSR. Gunakan pengecekan:

```ts
if (typeof window !== 'undefined') {
    // Browser-only logic
}
```

Atau jalankan kode browser di dalam effect/event handler.

### Passport key tidak ditemukan

Jalankan pada instalasi pertama:

```bash
php artisan passport:keys
```

Atau inject `PASSPORT_PRIVATE_KEY` dan `PASSPORT_PUBLIC_KEY`. Periksa permission file agar dapat dibaca oleh PHP-FPM tetapi tidak dapat dibaca user lain.

### Redirect URI tidak cocok

- URI callback harus sama persis dengan URI yang terdaftar.
- Periksa scheme, host, port, path, dan trailing slash.
- Jangan gunakan wildcard redirect URI.
- Gunakan HTTPS pada production.

### HTTP 419 / CSRF token mismatch

- Pastikan `APP_URL`, `SESSION_DOMAIN`, dan scheme sesuai URL browser.
- Pastikan cookie session dikirim dan tidak diblokir browser.
- Gunakan `SESSION_SECURE_COOKIE=true` hanya ketika aplikasi benar-benar melalui HTTPS.
- Jangan mencampur akses HTTP dan HTTPS.
- Bersihkan cookie lama setelah mengganti domain atau nama cookie.

### Undangan atau reset password tidak terkirim

Pada local, `MAIL_MAILER=log` menulis email ke `storage/logs/laravel.log`. Pada production, atur provider SMTP/API yang valid dan pastikan queue worker berjalan jika notifikasi diubah menjadi queued.

### Perubahan frontend tidak terlihat

Development:

```bash
npm run dev
```

Production atau tanpa Vite dev server:

```bash
npm run build
```

Jika manifest lama masih digunakan, lakukan hard refresh dan pastikan `public/hot` tidak tertinggal ketika Vite sudah berhenti.

### Config environment tidak berubah

Jika config telah dicache:

```bash
php artisan config:clear
php artisan config:cache
```

Jangan memanggil `env()` langsung dari application code. Gunakan `config()` karena `.env` tidak dimuat langsung setelah config cache dibuat.

## Keterbatasan Saat Ini

- SAML belum diimplementasikan. Nilai `saml` dapat muncul pada filter/data historis, tetapi registrasi baru hanya menerima `oidc` dan `oauth2`; perintah sinkronisasi juga melewati aplikasi SAML.
- Self-registration publik tidak diaktifkan. Pengguna dibuat melalui undangan administrator.
- Scope `phone` dan `address` masih reserved dan belum memiliki data claim.
- Scope `apps:read` dan `sessions:read` telah didefinisikan, tetapi endpoint API khusus untuk kedua resource tersebut belum tersedia.
- Metrik login dan uptime pada dashboard membaca kolom agregat aplikasi; pipeline agregasi telemetry eksternal belum disediakan di repository ini.
- Application registry mendukung status `maintenance`, tetapi alur UI utama berfokus pada revoke (`inactive`) dan reaktivasi (`active`).

## Struktur Direktori

```text
app/
├── Actions/                 # Aksi Fortify, audit, dan sinkronisasi client
├── Console/Commands/        # Perintah operasional SSO
├── Entities/                # Identity entity OpenID Connect
├── Http/Controllers/        # Controller portal dan keamanan
├── Http/Middleware/         # Active-user, Inertia, security headers
├── Http/Requests/           # Validasi dan authorization request
├── Listeners/               # Audit event autentikasi
├── Models/                  # User, aplikasi, session, audit
├── Policies/                # RBAC aplikasi dan pengguna
└── Providers/               # Fortify, Passport, policy, security defaults

config/
├── fortify.php              # Fitur autentikasi
├── inertia.php              # SSR dan page discovery
├── openid.php               # Scope dan endpoint OpenID Connect
└── passport.php             # Guard, key, dan koneksi Passport

resources/js/
├── components/              # Komponen UI bersama
├── layouts/                 # Layout portal dan autentikasi
├── pages/                   # Halaman Inertia React
└── types/                   # TypeScript types

routes/
├── api.php                  # API bearer token
├── console.php              # Scheduler
└── web.php                  # Portal administrasi

tests/
├── Feature/                 # Test fitur autentikasi dan SSO
└── Unit/                    # Unit test
```
