import { createContext } from "react";
import useLocalStorage from "../hooks/useLocalStorage";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useLocalStorage("studyai-user", null);

    function login(email, password, name = "") {
        if (!email || !password) {
            return false;
        }

        setUser({ name, email });
        return true;
    }

    function logout() {
        setUser(null);
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                login,
                logout,
                isAuthenticated: !!user,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}