import React from "react";

const Fab = ({
  onClick,
  children,
}: {
  onClick: () => void;
  children: React.ReactNode;
}) => (
  <button
    className="fixed bottom-6 right-6 bg-blue-600 text-white rounded-full shadow-lg px-6 py-3 text-lg font-bold hover:bg-blue-700 transition"
    onClick={onClick}
    aria-label="Floating Action Button"
  >
    {children}
  </button>
);

export default Fab;
