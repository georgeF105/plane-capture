import {createContext, useContext, useState, type ReactNode} from "react";

interface AppContextProps {
  featureFlags: {
    DEV_UPLOAD_ENABLED: boolean;
    EXPORT_ENABLED: boolean;
    SENSORS_ENABLED: boolean;
  };
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextProps | undefined>(undefined);

export const AppProvider = ({children}: {children: ReactNode}) => {
  const [toasts, setToasts] = useState<string[]>([]);
  const featureFlags = {
    DEV_UPLOAD_ENABLED: true,
    EXPORT_ENABLED: true,
    SENSORS_ENABLED: true,
  };
  const showToast = (msg: string) => {
    setToasts((prev) => [...prev, msg]);
    setTimeout(() => setToasts((prev) => prev.slice(1)), 3000);
  };
  return (
    <AppContext.Provider value={{featureFlags, showToast}}>
      {children}
      {/* Toasts */}
      <div className="fixed top-4 right-4 z-50 space-y-2">
        {toasts.map((msg, i) => (
          <div
            key={i}
            className="bg-black/80 text-white px-4 py-2 rounded shadow-lg animate-fade-in"
          >
            {msg}
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
};
