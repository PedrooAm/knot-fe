interface ErrorIconProps {
  fill?: string;
  stroke?: string;
}

const ErrorIcon = ({
  fill = "#FF383C",
  stroke = "#fff",
}: ErrorIconProps) => {
  return (
    <svg
      className="h-[14px] w-[14px]"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" fill={fill} />
      <path
        d="M12 7v6M12 17h.01"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
};

export default ErrorIcon;