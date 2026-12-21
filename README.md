# @carlog/ui-package

Reusable UI for CarLog | سجل المركبة: design tokens, base styles and components. Props in, UI out: no Redux, routing or API calls.

## Use in an app

```ts
import '@carlog/ui-package/style.css'; // tokens, Almarai font, base styles
import { Icon } from '@carlog/ui-package';
```

- The page must be RTL: `<html lang="ar" dir="rtl">`.
- Theme: light by default. Set `data-theme="dark"` on `<html>` for dark mode.
- Use only semantic variables (`var(--color-text-primary)`), never raw hex.

## Develop

```bash
npm install
npm run tokens   # regenerate src/theme/tokens.css after design/tokens/tokens.json changes
npm run build    # type-check + build dist/
```

Design source: `../../design/DESIGN_SYSTEM.md` and `../../design/tokens/tokens.json` (owned by the UI Designer, read-only here).
