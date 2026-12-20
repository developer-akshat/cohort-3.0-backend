import { useDispatch, useSelector } from "react-redux";
import { login, logout, register } from "../state/authSlice.js";

/**
 * Exposes authentication state and the feature's user actions.
 */
export function useAuth() {
  const dispatch = useDispatch();
  const auth = useSelector((state) => state.auth);

  return {
    ...auth,
    signIn: (credentials) => dispatch(login(credentials)),
    signUp: (credentials) => dispatch(register(credentials)),
    signOut: () => dispatch(logout()),
  };
}
