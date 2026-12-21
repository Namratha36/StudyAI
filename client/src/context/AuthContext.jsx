import { useState } from "react";
import AuthContext from "./AuthContext";

import {
    loginUser,
    registerUser,
    logoutUser,
    getCurrentUser
} from "../services/authService";

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() =>
        localStorage.getItem("token") ? getCurrentUser() : null
    );

    async function login(email, password) {
        const loggedInUser = await loginUser(email, password);
        setUser(loggedInUser);
        return loggedInUser;
    }

    async function register(name, email, password) {
        const registeredUser = await registerUser(
            name,
            email,
            password
        );
        setUser(registeredUser);
        return registeredUser;
    }

    function logout() {
        logoutUser();
        setUser(null);
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                login,
                register,
                logout,
                isAuthenticated: !!user
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}