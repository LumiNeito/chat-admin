import { useState } from 'react';

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  onClick: () => void;
}

export const ImageWithFallback = ({ src, alt, onClick }: ImageWithFallbackProps) => {
  const [imageError, setImageError] = useState(false);

  return (
    <img
      src={imageError ? '/fallback.jpg' : src}
      alt={imageError ? 'Fallback' : alt}
      className="fileImage"
      width={300}
      height={200}
      onClick={onClick}
      style={{
        objectFit: 'cover',
        cursor: 'pointer',
      }}
      onError={() => setImageError(true)}
    />
  );
};
