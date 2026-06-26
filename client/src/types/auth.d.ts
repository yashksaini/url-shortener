export type User = {
  _id: string;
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

export type LoginResponse = {
  token: string;
  user: User;
};

export type RegisterPayload = AuthCredentials & {
  name: string;
};
export type RegisterResponse = {
  token: string;
  user: User;
};

export type AuthResponse = {
  token: string;
  user: User;
};
