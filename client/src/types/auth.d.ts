export type User = {
  id: string;
  name: string;
  email: string;
};

type AuthCredentials = {
  email: string;
  password: string;
};

export type LoginPayload = AuthCredentials;
export type MeResponse = {
  user: User;
};

export type RegisterPayload = AuthCredentials & {
  name: string;
};
export type UserTokenResponse = {
  accessToken: string;
  user: User;
};
