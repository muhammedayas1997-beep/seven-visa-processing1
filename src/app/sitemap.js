export default function sitemap() {
  const baseUrl = "https://sevenvisaprocessing.com";
  const routes = [
    "",
    "/umrah",
    "/services",
    "/apply",
    "/jobs",
    "/contact",
    "/portal",
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: route === "" ? 1 : 0.8,
  }));
}