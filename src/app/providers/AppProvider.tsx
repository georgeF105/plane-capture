import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";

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

  const showToast = useCallback((msg: string) => {
    console.log("showToast called with:", msg); // Debug log
    setToasts((prev) => [...prev, msg]);
    setTimeout(() => setToasts((prev) => prev.slice(1)), 3000);
  }, []);
  return (
    <AppContext.Provider value={{featureFlags, showToast}}>
      {children}
      {/* Toasts */}
      <div
        style={{
          position: "fixed",
          top: "16px",
          right: "16px",
          zIndex: 50,
          display: "flex",
          flexDirection: "column",
          gap: "8px",
        }}
      >
        {toasts.map((msg, i) => (
          <div
            key={i}
            style={{
              backgroundColor: "rgba(0, 0, 0, 0.8)",
              color: "white",
              padding: "8px 16px",
              borderRadius: "6px",
              boxShadow: "0 10px 25px -12px rgba(0, 0, 0, 0.25)",
              fontSize: "14px",
              maxWidth: "300px",
              animation: "fadeIn 0.3s ease-in-out",
            }}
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
