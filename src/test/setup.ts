import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

// jsdom has no layout, so its own scrollTo only logs an error.
window.scrollTo = vi.fn();
