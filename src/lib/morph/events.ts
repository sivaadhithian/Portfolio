/**
 * Fired by the theme switch just before the theme changes. PageMorph listens and stops any page morph
 * that is running (coloured dots / stars), so a half-played animation can never carry over into the other theme.
 */
export const THEME_CHANGE_EVENT = "sa:theme-change";
