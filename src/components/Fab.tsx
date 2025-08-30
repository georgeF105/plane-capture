import React from "react";

const Fab = ({
  onClick,
  children,
}: {
  onClick: () => void;
  children: React.ReactNode;
}) => (
  <button
    style={{
      position: "fixed",
      bottom: "24px",
      right: "24px",
      backgroundColor: "#2563eb",
      color: "white",
      borderRadius: "50%",
      width: "56px",
      height: "56px",
      boxShadow: "0 10px 25px -12px rgba(0, 0, 0, 0.25)",
      border: "none",
      fontSize: "24px",
      fontWeight: "bold",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 1000,
      transition: "all 0.2s ease",
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.backgroundColor = "#1d4ed8";
      e.currentTarget.style.transform = "scale(1.05)";
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.backgroundColor = "#2563eb";
      e.currentTarget.style.transform = "scale(1)";
    }}
    onClick={() => {
      console.log("FAB clicked!"); // Debug log
      onClick();
    }}
    aria-label="Floating Action Button"
  >
    {children}
  </button>
);

export default Fab;
