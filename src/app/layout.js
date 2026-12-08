import "../styles/globals.css";

export const metadata = {
  metadataBase: new URL("https://sevenvisaprocessing.com"),
  title: {
    default: "Seven Visa Processing & Tours | Umrah, Work Visa, Study & Flights",
    template: "%s | Seven Visa Processing",
  },
  description:
    "Seven Visa Processing & Tours — Normal & Ramadan Umrah complete packages, overseas work visa placement, First Degree & Master's scholarships, visit visas, and flight bookings.",
  keywords: [
    "Seven Visa",
    "Seven Visa Processing",
    "Seven Visa Processing & Tours",
    "Umrah packages",
    "Ramadan Umrah",
    "Work visa",
    "Study abroad scholarships",
    "Visit visa",
    "Flight booking",
  ],
  openGraph: {
    title: "Seven Visa Processing & Tours",
    description:
      "Umrah complete packages, overseas work visa placement, study scholarships, visit visas & flight bookings.",
    url: "https://sevenvisaprocessing.com",
    siteName: "Seven Visa Processing",
    type: "website",
  },
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Seven Visa Processing & Tours",
  url: "https://sevenvisaprocessing.com",
  logo: "https://sevenvisaprocessing.com/logo.png",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema),
          }}
        />
        {children}
      </body>
    </html>
  );
}