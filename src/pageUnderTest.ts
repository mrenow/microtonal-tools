import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Each test draws its own page, so nothing another test drew is still on it.
afterEach(cleanup);
