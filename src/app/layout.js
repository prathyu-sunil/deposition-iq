
import "./globals.css";

export const metadata = {
  title: "DepositionIQ | Legal Intelligence Workspace",
  description:
    "Compare deposition transcripts, identify contradictions, verify evidence, and review explainable confidence scores.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
