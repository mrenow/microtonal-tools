import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Each test draws its own page, so nothing another test drew is still on it.
afterEach(cleanup);

// The page a test runs on draws a window over the page but does not open or close one, so a window
// under test is opened and closed here as a browser would.
HTMLDialogElement.prototype.showModal ??= function showModal(this: HTMLDialogElement) {
    this.open = true;
};
HTMLDialogElement.prototype.close ??= function close(this: HTMLDialogElement) {
    this.open = false;
};

// The page under test has no scrolling of its own, so bringing a thing within sight does nothing.
Element.prototype.scrollIntoView ??= function scrollIntoView() {};
