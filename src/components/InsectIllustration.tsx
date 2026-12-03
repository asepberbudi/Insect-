import { useState } from 'react';
import { Bug } from 'lucide-react';
import type { InsectInfo } from '../data/insects';

interface InsectIllustrationProps {
  insect: InsectInfo;
  className?: string;
}

export function InsectIllustration({
  insect,
  className = '',
}: InsectIllustrationProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center rounded-2xl ${insect.theme.cardBg} p-4 text-center ${className}`}
      >
        <Bug className={`h-14 w-14 ${insect.theme.titleColor}`} aria-hidden="true" />
        <span className={`mt-2 font-display text-lg font-semibold ${insect.theme.titleColor}`}>
          {insect.name}
        </span>
      </div>
    );
  }

  return (
    <img
      src={insect.imagePath}
      alt={`Friendly storybook illustration of a ${insect.name}`}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`h-full w-full object-cover select-none ${className}`}
      draggable={false}
    />
  );
}
