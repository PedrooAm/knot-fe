interface ArrowProps {
  color?: string;
  className?: string;
}

const Arrow = ({
  color = "#D9D9D9",
  className = "",
}: ArrowProps) => {
  return (
    <svg
      className={className}
      width="12"
      height="8"
      viewBox="0 0 12 8"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M1.41 0L6 4.58L10.59 0L12 1.41L6 7.41L0 1.41L1.41 0Z"
        fill={color}
      />
    </svg>
  );
};

export default Arrow;