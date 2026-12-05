import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Reset Password | SkyHub Admin Portal",

  description:
    "Secure password recovery for SkyHub Aviation Academy.",

  referrer: "no-referrer",

  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function ResetPasswordLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <>{children}</>;
}