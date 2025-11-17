// src/context/usercontext.jsx
import { createContext, useContext, useState } from "react";

// EXPORT BOTH
export const UserContext = createContext();
export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const updateUser = (userData) => {
    setUser(userData);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("AccessToken");
  };

  return (
    <UserContext.Provider value={{ user, updateUser, logout }}>
      {children}
    </UserContext.Provider>
  );
};

export default UserProvider;
// Helper
export const useUser = () => useContext(UserContext);