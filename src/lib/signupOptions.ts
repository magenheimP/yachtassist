// The two kinds of account on the Sign up page (port agents sign up as
// contractors and say so in their profile). Labels are under SignUp.roles.<key> in the messages.
export const SIGN_UP_ROLES = ["captain", "contractor"] as const;
export type SignUpRole = (typeof SIGN_UP_ROLES)[number];

// Labels are under SignUp.boatTypes.<key>.
export const BOAT_TYPES = ["sailing", "motor", "multihull", "other"] as const;
export type BoatType = (typeof BOAT_TYPES)[number];

export const MAX_EMAIL_LENGTH = 254;
export const MAX_COUNTRY_LENGTH = 60;
