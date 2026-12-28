/**
 * For anything that follows the cursor. Damped just past the point where a
 * spring would overshoot (2 * sqrt(stiffness) = 28.3), so it never wobbles.
 */
export const FOLLOW_SPRING = { stiffness: 200, damping: 30, mass: 1 };
