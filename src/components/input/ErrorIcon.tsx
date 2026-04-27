const ErrorIcon = () => {
  return (
    <svg
      className="h-[14px] w-[14px]"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" fill="#FF383C" />
      <path
        d="M12 7v6M12 17h.01"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
};

export default ErrorIcon;