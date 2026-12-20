# CineVerse

[IT 110 group project · Caraga State University](https://github.com/clemstacs/CineVerse)

CineVerse follows Studio Ghibli films across three periods. Browse the early years (1986–1999), explore unfamiliar worlds in the 2000s, then discover new perspectives from 2010 onward. Open a film to read its synopsis, save it to a private watchlist, track its status, rate it and write a review.

## Local setup for a new clone

The development machine used Windows 11, Laravel Herd, PHP 8.5, Composer 2, Node.js 26, npm 11 and PostgreSQL 17. Install Git and enable PHP's pdo_pgsql extension. Use the committed dependency lockfiles. The project uses Laravel 13, React, Inertia, TypeScript and Tailwind CSS.

1. In pgAdmin create an empty PostgreSQL database named cineverse. Use a local role that can create tables there.
2. Open Command Prompt. For a new installation under Herd run the following commands. If you already have a working clone, preserve your existing .env and application key.

```cmd
cd /d "%USERPROFILE%\Herd"
git clone https://github.com/clemstacs/CineVerse.git cineverse
cd cineverse
copy .env.example .env
composer install
php artisan key:generate
```

3. Edit the existing values in .env. Remove any leading # from database settings. Replace placeholders locally. Never commit passwords, .env or logs.

```dotenv
APP_NAME=CineVerse
APP_URL=http://cineverse.test
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=cineverse
DB_USERNAME=your_local_role
DB_PASSWORD="your_local_password"
MAIL_MAILER=log
```

4. Run the following from the project directory.

```cmd
php artisan config:clear
php artisan migrate
npm.cmd ci
npm.cmd run build
```

5. With Herd and PostgreSQL running, open http://cineverse.test. For live editing run npm.cmd run dev. To use Laravel's built-in server instead, set APP_URL to http://127.0.0.1:8000, clear the configuration cache, run php artisan serve and use that address consistently.

## First sign-in

Register a test account. With the local log mailer, open storage/logs/laravel.log and find the latest plain-text “Verify Email Address” link for that account. Open the complete URL in the same signed-in browser. Keep it private. If expired, resend and use the newest link. The dashboard requires verification.

## Application flow

- routes/web.php maps the homepage, dashboard and watchlist. Inertia passes Laravel data to resources/js/pages/welcome.tsx and updates the interface during navigation.
- CinemaController uses Laravel's HTTP client to retrieve the [Studio Ghibli API catalog](https://ghibliapi.vercel.app/films). The release dates, descriptions and directors support the chronological story. No API key is required for this endpoint.
- Laravel caches the catalog for one hour because historical film metadata changes infrequently. A failed request can take up to five seconds before fallback. The fallback is also cached. Local data lives in resources/cinema.json and artwork in public/cinema. New films may lack local images. Poster images load lazily.
- Laravel authenticates requests through a session cookie. Protected watchlist routes require login. The server restricts queries to the signed-in user and checks ownership on updates and deletions. The watch_items table links user_id to users and prevents duplicate user/film pairs. Each entry retains a film snapshot, status, optional rating from 1 to 5 and optional review up to 1,000 characters.
- Dashboard counts derive from saved items. The average includes all rated films, including films marked Plan to watch.

## Verification and recovery

Save a film, reload My list, change the status and rating, then remove the entry. Check that a second account cannot see the first account's records. Run automated tests only with a dedicated disposable testing database. CinemaTest uses RefreshDatabase.

For an offline demonstration, leave Herd and PostgreSQL running. Disconnect Wi-Fi, run the command below and refresh the homepage. Look for “Offline collection”. After reconnecting, repeat the command and reload to retry the API.

```cmd
php artisan cache:forget cineverse.films.v1
```

## Local observations on December 19, 2026

| Check | Observed result |
|---|---|
| Watchlist creation and reading | One saved, one watched, 5.0/5 on the dashboard |
| Update and delete | Both confirmed manually |
| Two accounts | Private lists remained separate in the interface |
| API unavailable | Offline collection message and local film artwork displayed |
| Dashboard at 390 × 844 | Two-column statistics and a saved film with an Edit control visible |

One browser Network comparison with browser caching disabled recorded Load at 1.50 s then 0.892 s (40.53% lower). Finish was 2.02 s then 1.36 s. Request counts differed (29 and 26), so the comparison cannot isolate the effect of server caching.

## Credits

Built from the Laravel React starter kit. Film metadata comes from the Studio Ghibli API and artwork from TMDB image URLs provided by the API. Artwork belongs to its respective owners. This is an unofficial educational project. ChatGPT/Codex assisted with implementation, troubleshooting, tests and documentation.
