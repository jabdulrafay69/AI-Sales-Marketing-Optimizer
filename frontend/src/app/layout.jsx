import "./globals.css";

export const metadata = {
  title: "AI Sales & Marketing Budget Optimizer",
  description: "Genetic Algorithm powered marketing budget allocation",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
