import type { Metadata } from "next";
import "./style.css";
import "./journey.css";
export const metadata: Metadata = {
  title: "AFTERHOURS™ — The Company That Never Sleeps",
  description:
    "Explore a twenty-four hour business cycle inside the Afterhours office.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
