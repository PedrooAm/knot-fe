export default function Button({ children, variant = "secondary", ...props }: any) {
  return (
    <button {...props}
      className={`rounded px-4 py-2 ${props.className} ${
        variant === "primary" ? "bg-blue-500 text-white" : "bg-gray-300 text-gray-700"
      }`}
    >
      {children}
    </button>
  );
}