import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

afterEach(() => cleanup());

// jsdom does not lay out pages, so it has no scrollIntoView; the Dropdown calls it to keep the highlight visible.
Element.prototype.scrollIntoView = function scrollIntoView() {};
