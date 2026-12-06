import { useAuth } from "../hooks/useAuth";

// This is a wrapper component that initializes authentication state when the app loads. It uses the useAuth hook to check if the user is authenticated and fetches the user data if necessary. It also handles redirecting the user to the login page if they are not authenticated.
const AuthInitializer = ({ children }: { children: React.ReactNode }) => {
  useAuth();

  return <>{children}</>;
};

export default AuthInitializer;
