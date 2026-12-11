export type SignupBody = {
  username: string;
  password: string;
};

export type PublicUser = {
  id: string;
  username: string;
  /** ISO timestamp as returned by the API. */
  createdAt: string;
};
