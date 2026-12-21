# @carlog/ui-package

Reusable UI for CarLog | سجل المركبة: design tokens, base styles and components. Props in, UI out: no Redux, routing or API calls.

## Use in an app

```ts
import '@carlog/ui-package/style.css'; // tokens, Almarai font, base styles
import { Button, TextField, ToastProvider } from '@carlog/ui-package';
```

Wrap the app once in `<ToastProvider>` to use `useToast()`.

## Components

| Group | Components |
|---|---|
| Actions | `Button`, `Spinner`, `RouteLoader`, `Icon` |
| Fields | `TextField`, `PasswordField`, `NumberField`, `OtpInput`, `DateField`, `Dropdown`, `PlateInput` |
| Choices | `Checkbox` (links + error for consent), `Radio`, `Switch`, `OptionCards` |
| Display | `Card`, `Avatar`, `ProgressBar`, `PlateTag`, `AccountMenu` |
| Feedback | `Banner`, `ToastProvider` + `useToast`, `Dialog` |

- Digits (D-32): `TextField`, `NumberField`, `OtpInput` and `PlateInput` turn Arabic-Indic and Persian digits into 0-9. `PasswordField` never changes a character.
- Dates are stored as Gregorian ISO (`2027-02-19`); Hijri is display and picking only.
- Plates are stored as Latin letters + Western digits (`BJD 4821`).

- The page must be RTL: `<html lang="ar" dir="rtl">`.
- Theme: light by default. Set `data-theme="dark"` on `<html>` for dark mode.
- Use only semantic variables (`var(--color-text-primary)`), never raw hex.

## Link into an app (local development)

```bash
npm run build && npm link                 # in frontend/package
npm link @carlog/ui-package               # in the app
```

## Playground (try every component)

```bash
npm install
npm run playground   # http://localhost:5190
```

The playground lives in `playground/`; it is dev-only and never part of `dist/`. It shows every component with its states, a light/dark switch and the stored value under each field.

## Tests

```bash
npm test             # Vitest + Testing Library (jsdom), one run
npm run test:watch
```

Tests sit next to their code (`*.test.ts(x)`) and are never part of `dist/`.

## Develop

```bash
npm install
npm run tokens   # regenerate src/theme/tokens.css after design/tokens/tokens.json changes
npm run build    # type-check + build dist/
```

Design source: `../../design/DESIGN_SYSTEM.md` and `../../design/tokens/tokens.json` (owned by the UI Designer, read-only here).
