import * as React from "react";

export interface RenderLinkProps {
  href: string;
  className?: string;
  children: React.ReactNode;
  onClick?: (event: React.MouseEvent) => void;
  "aria-current"?: "page";
  "aria-label"?: string;
  "data-active"?: boolean;
}

export type RenderLinkFn = (props: RenderLinkProps) => React.ReactNode;

export function defaultRenderLink({
  href,
  className,
  children,
  onClick,
  ...rest
}: RenderLinkProps): React.ReactNode {
  return React.createElement("a", { href, className, onClick, ...rest }, children);
}
