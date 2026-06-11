interface CalendarProps {
  className?: string;
}

const Calendar = ({ className = "" }: CalendarProps) => {
  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect x="2" y="4" width="16" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <path d="M6 1.75V5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M14 1.75V5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M5 8.5H15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="7" cy="12.5" r="1" fill="currentColor" />
      <circle cx="10" cy="12.5" r="1" fill="currentColor" />
      <circle cx="13" cy="12.5" r="1" fill="currentColor" />
    </svg>
  );
};

export default Calendar;
