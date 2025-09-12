import { createContext, useContext, useState, useEffect } from "react";

const ContextApi = createContext();

export const ContextProvider = ({ children }) => {
  const [token, setToken] = useState(() => {
    return sessionStorage.getItem("JWT_TOKEN") || null;
  });

  // Update sessionStorage whenever token changes
  useEffect(() => {
    if (token) {
      sessionStorage.setItem("JWT_TOKEN", token);
    } else {
      sessionStorage.removeItem("JWT_TOKEN");
    }
  }, [token]);

  const sendData = { token, setToken };
  return <ContextApi.Provider value={sendData}>{children}</ContextApi.Provider>;
};

export const useStoreContext = () => {
  const context = useContext(ContextApi);
  return context;
};