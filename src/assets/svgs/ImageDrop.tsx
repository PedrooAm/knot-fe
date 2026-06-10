interface ImageDropProps {
  className?: string;
}

const ImageDrop = ({ className = "" }: ImageDropProps) => {
  return (
    <svg
      className={className}
      width="30" 
      height="30" 
      viewBox="0 0 24 24" 
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      xmlns="http://www.w3.org/2000/svg"
    >
     
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
     
      <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" />
     
      <polyline points="21 15 16 10 5 21" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
};

export default ImageDrop;