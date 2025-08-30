const Toasts = ({toasts}: {toasts: string[]}) => (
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
);

export default Toasts;
