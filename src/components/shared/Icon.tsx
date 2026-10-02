import type { SVGProps } from "react";

/**
 * Shared icon library for the storefront.
 *
 * Stroke-based icons share a consistent 1.55 stroke-width
 * with the original design system. Each icon is decorative
 * by default and uses aria-hidden so screen readers ignore
 * it unless wrapped with an accessible label.
 */

export type IconName =
  | "search"
  | "user"
  | "bag"
  | "heart"
  | "heartFilled"
  | "eye"
  | "arrow"
  | "chevron"
  | "chevronLeft"
  | "chevronRight"
  | "shield"
  | "truck"
  | "chat"
  | "instagram"
  | "menu"
  | "close"
  | "check"
  | "plus"
  | "minus"
  | "info"
  | "warning"
  | "alert"
  | "package"
  | "location"
  | "phone"
  | "send"
  | "image"
  | "paperclip"
  | "x";

const PATH_BY_NAME: Record<IconName, React.ReactNode> = {
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.2 4.2" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="3.2" />
      <path d="M5.5 20c.8-3.2 3-5 6.5-5s5.7 1.8 6.5 5" />
    </>
  ),
  bag: (
    <>
      <path d="M5 8.5h14l-1 11H6l-1-11Z" />
      <path d="M9 8.5V6a3 3 0 0 1 6 0v2.5" />
    </>
  ),
  heart: <path d="M20.8 8.8c0 5.2-8.8 10.1-8.8 10.1S3.2 14 3.2 8.8A4.6 4.6 0 0 1 12 6.5a4.6 4.6 0 0 1 8.8 2.3Z" />,
  heartFilled: (
    <path
      d="M20.8 8.8c0 5.2-8.8 10.1-8.8 10.1S3.2 14 3.2 8.8A4.6 4.6 0 0 1 12 6.5a4.6 4.6 0 0 1 8.8 2.3Z"
      fill="currentColor"
      stroke="none"
    />
  ),
  eye: (
    <>
      <path d="M2.5 12s3.4-5 9.5-5 9.5 5 9.5 5-3.4 5-9.5 5-9.5-5-9.5-5Z" />
      <circle cx="12" cy="12" r="2.2" />
    </>
  ),
  arrow: (
    <>
      <path d="M4 12h15" />
      <path d="m14 7 5 5-5 5" />
    </>
  ),
  chevron: <path d="m8 10 4 4 4-4" />,
  chevronLeft: <path d="m14 10-4 4-4-4" />,
  chevronRight: <path d="m10 6 4 6-4 6" />,
  shield: (
    <>
      <path d="M12 3 19 6v5c0 4.8-3 8.1-7 10-4-1.9-7-5.2-7-10V6l7-3Z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  truck: (
    <>
      <path d="M3 6h11v10H3z" />
      <path d="M14 10h4l3 3v3h-7z" />
      <circle cx="7" cy="18" r="1.7" />
      <circle cx="18" cy="18" r="1.7" />
    </>
  ),
  chat: (
    <>
      <path d="M4 5.5h16v11H8l-4 3v-14Z" />
      <path d="M8 10h8M8 13h5" />
    </>
  ),
  instagram: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="4" />
      <circle cx="12" cy="12" r="3.5" />
      <circle cx="17.2" cy="6.8" r=".7" fill="currentColor" stroke="none" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  check: <path d="m5 12 5 5L20 7" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </>
  ),
  warning: (
    <>
      <path d="M12 3 21 20H3z" />
      <path d="M12 10v5M12 17.5h.01" />
    </>
  ),
  alert: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v5M12 16h.01" />
    </>
  ),
  package: (
    <>
      <path d="M3 7.5 12 3l9 4.5v9L12 21 3 16.5z" />
      <path d="M3 7.5 12 12l9-4.5M12 12v9" />
    </>
  ),
  location: (
    <>
      <path d="M12 21s7-7 7-12a7 7 0 0 0-14 0c0 5 7 12 7 12Z" />
      <circle cx="12" cy="9" r="2.5" />
    </>
  ),
  phone: (
    <path d="M5 4.5h3l2 5-2.5 1.5a11 11 0 0 0 5.5 5.5L14.5 14l5 2v3a2 2 0 0 1-2 2A14 14 0 0 1 3 6.5a2 2 0 0 1 2-2Z" />
  ),
  send: <path d="M3 12 21 3l-4 18-5-7-9-2Z" />,
  image: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <circle cx="9" cy="10" r="1.5" />
      <path d="m4 17 9-9 9 9" />
    </>
  ),
  paperclip: (
    <path d="M16 7 9 14a3 3 0 0 0 4.2 4.2l8-8a5 5 0 0 0-7-7l-8 8a7 7 0 0 0 9.9 9.9L19 9" />
  ),
  x: <path d="M6 6l12 12M18 6 6 18" />,
};

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, "name"> {
  name: IconName;
  size?: number;
}

export default function Icon({
  name,
  size = 20,
  strokeWidth = 1.55,
  "aria-hidden": ariaHidden = true,
  ...rest
}: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={ariaHidden}
      {...rest}
    >
      {PATH_BY_NAME[name]}
    </svg>
  );
}