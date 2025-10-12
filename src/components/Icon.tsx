import { ComponentProps } from 'react';
import clsx from 'clsx';

const paths: Record<string, string> = {
  plus: 'M12 5v14m-7-7h14',
  workflow: 'M4 7h10M4 12h6M4 17h14m-4 0v-4m0 4 2 2m-2-2-2 2',
  draft: 'M6 4h9l5 5v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
  published: 'M5 12.5 9 16l10-10',
  sun: 'M12 4V2m0 20v-2m8-8h2M2 12h2m15.07 7.07 1.41 1.41M5.52 5.52 4.11 4.11m0 15.78 1.41-1.41M19.49 4.51l-1.41 1.41M12 6a6 6 0 1 1 0 12 6 6 0 0 1 0-12z',
  moon: 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z',
  dots: 'M5 12h.01M12 12h.01M19 12h.01',
  trash: 'M4 7h16M9 7V4h6v3m2 0v11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V7z',
  share: 'm14 3 7 7-7 7M5 12h16',
  play: 'M8 5v14l11-7L8 5z',
  edit: 'M11 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6',
  grid: 'M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z',
  branch: 'M7 5h4a4 4 0 0 1 4 4v3a3 3 0 1 0 3 3v-3a7 7 0 0 0-7-7H7zM7 5v9a3 3 0 1 0 3 3',
  agent: 'M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm0 2c-4 0-7 2-7 4v2h14v-2c0-2-3-4-7-4z',
  clipboard: 'M9 3h6l1 2h3v16H5V5h3l1-2z',
  close: 'M6 6l12 12M6 18 18 6',
  shield: 'M12 3 5 6v6c0 4.97 3.58 9.41 7 10 3.42-.59 7-5.03 7-10V6l-7-3z',
  loop: 'M4 12a8 8 0 0 1 8-8h2m6 8a8 8 0 0 1-8 8h-2M8 8 4 12l4 4m8-8 4 4-4 4',
};

type IconName = keyof typeof paths;

interface IconProps extends ComponentProps<'svg'> {
  name: IconName;
}

const Icon = ({ name, className, ...props }: IconProps) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={clsx('h-5 w-5', className)}
    {...props}
  >
    <path d={paths[name]} />
  </svg>
);

export default Icon;
