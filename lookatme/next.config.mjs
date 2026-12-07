/** @type {import('next').NextConfig} */
const nextConfig = {
  // Verify a production build without overwriting a running dev server.
  distDir: process.env.NEXT_OUTPUT_DIR || ".next",
  images: {
    // Qualities used by the portrait and project imagery.
    qualities: [75, 85],
  },
  async redirects() {
    return [
      // Background is a section of the landing page; its old addresses land on it.
      { source: "/background", destination: "/#background", permanent: true },
      { source: "/about", destination: "/#background", permanent: true },
      // `/experience/<slug>` pages exist, so a visitor trimming the URL back
      // lands somewhere real instead of a 404.
      { source: "/experience", destination: "/#experience", permanent: false },
      // Removed projects: old links land on the library.
      ...["folder-sorter", "code-generator", "number-guessing-game", "tic-tac-toe", "typemonke"].map((slug) => ({
        source: `/projects/${slug}`,
        destination: "/projects",
        permanent: true,
      })),
    ];
  },
};

export default nextConfig;
