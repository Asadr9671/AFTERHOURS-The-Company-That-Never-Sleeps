import type { Metadata } from "next";
import "./style.css";
export const metadata: Metadata = {
  title: "AFTERHOURS™ — Growth doesn’t clock out.",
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
