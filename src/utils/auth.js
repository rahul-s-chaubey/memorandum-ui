import { decodeJWT } from "./jwt";

export const getLoggedInUser = () => {
  const token = localStorage.getItem("token");
  if (!token) return null;

  return decodeJWT(token);
};
