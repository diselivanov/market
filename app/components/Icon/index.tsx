import type { ReactElement, SVGProps } from 'react';

type IconDef = {
  viewBox: string;
  content: ReactElement;
};

const icons: Record<string, IconDef> = {
  chevronLeft: {
    viewBox: '0 0 24 24',
    content: <path d="m15 18-6-6 6-6" />,
  },
  chevronRight: {
    viewBox: '0 0 24 24',
    content: <path d="m9 18 6-6-6-6" />,
  },
  chevronDown: {
    viewBox: '0 0 24 24',
    content: <path d="m6 9 6 6 6-6" />,
  },
  cross: {
    viewBox: '0 0 24 24',
    content: (
      <g>
        <path d="M18 6 6 18" />
        <path d="m6 6 12 12" />
      </g>
    ),
  },
  imagePlus: {
    viewBox: '0 0 24 24',
    content: (
      <g>
        <path d="M16 5h6" />
        <path d="M19 2v6" />
        <path d="M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5" />
        <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
        <circle cx="9" cy="9" r="2" />
      </g>
    ),
  },
};

type Props = SVGProps<SVGSVGElement> & {
  name: keyof typeof icons;
  size?: number;
};

export default function Icon({ name, size = 24, ...props }: Props) {
  const def = icons[name];
  if (!def) return null;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox={def.viewBox}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      {def.content}
    </svg>
  );
}
