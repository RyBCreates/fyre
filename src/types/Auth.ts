export type LoginResponse = {
  userId: string;
  displayName: string;
  email: string;
  token: string;
};

export type CurrentUserResponse = {
  userId: string;
  displayName: string;
  email: string;
};