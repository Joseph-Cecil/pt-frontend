let landedOnHome = false;

/**
 * Called by main.tsx at startup. Pages are lazy chunks, so by the time the
 * homepage's code runs after an in-app navigation the URL already says "/".
 * It has to be a call: a bare constant gets bundled into the homepage chunk.
 */
export const recordLanding = () => {
  landedOnHome = window.location.pathname === "/";
};

/** Whether this page load started on the homepage. */
export const didLandOnHome = () => landedOnHome;
