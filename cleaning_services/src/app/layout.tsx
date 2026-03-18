import "~/styles/globals.css";
import { type Metadata }    from "next";
import { SessionProvider }  from "next-auth/react";
import { TRPCReactProvider } from "~/trpc/provider";

export const metadata: Metadata = {
  title:       "CleanHub",
  description: "Find trusted cleaners or cleaning work near you",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <SessionProvider>
          <TRPCReactProvider>
            {children}
          </TRPCReactProvider>
        </SessionProvider>
      </body>
    </html>
  );
}