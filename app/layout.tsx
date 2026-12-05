import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SkyHub Aviation Academy",
  description:
    "SkyHub Aviation Academy - Professional Aviation Training",
};

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <Script
          id="google-tag-manager"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                var path = window.location.pathname;

                var isProtectedRoute =
                  path === '/admin' ||
                  path.startsWith('/admin/') ||
                  path === '/verify-email' ||
                  path.startsWith('/verify-email/') ||
                  path === '/reset-password' ||
                  path === '/forgot-password';

                if (isProtectedRoute) {
                  return;
                }

                if (
                  new URLSearchParams(
                    window.location.search
                  ).has('token')
                ) {
                  return;
                }

                (function(w,d,s,l,i){
                  w[l]=w[l]||[];

                  w[l].push({
                    'gtm.start': new Date().getTime(),
                    event:'gtm.js'
                  });

                  var f=d.getElementsByTagName(s)[0],
                  j=d.createElement(s),
                  dl=l!='dataLayer'?'&l='+l:'';

                  j.async=true;

                  j.src=
                    'https://www.googletagmanager.com/gtm.js?id='+i+dl;

                  f.parentNode.insertBefore(j,f);

                })(
                  window,
                  document,
                  'script',
                  'dataLayer',
                  'GTM-KGL5FSH7'
                );
              })();
            `,
          }}
        />
      </head>

      <body className="min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}