interface LocationProps {
  className?: string;
}

const Location = ({ className = "" }: LocationProps) => {
  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M10 2.25C6.41015 2.25 3.5 5.16015 3.5 8.75C3.5 12.8125 10 18.25 10 18.25C10 18.25 16.5 12.8125 16.5 8.75C16.5 5.16015 13.5899 2.25 10 2.25Z"
        stroke="currentColor"
        strokeWidth="1.5"
        fill="none"
      />
      <circle cx="10" cy="8.75" r="2" fill="currentColor" />
    </svg>
  );
};

export default Location;
