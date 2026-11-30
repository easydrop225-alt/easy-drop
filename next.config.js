/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
    // Économie du quota Vercel « Image Optimization » (forfait gratuit) :
    // - les fichiers ont des noms uniques (horodatés) et ne changent jamais,
    //   donc une image optimisée peut rester en cache 31 jours au lieu
    //   d'être recalculée toutes les heures (moins de transformations, de
    //   lectures/écritures de cache, et de téléchargements depuis Supabase) ;
    // - un seul format (WebP) et une liste courte de tailles = moins de
    //   variantes différentes à générer pour une même photo, sans perte
    //   visible sur téléphone.
    minimumCacheTTL: 2678400,
    formats: ["image/webp"],
    deviceSizes: [640, 828, 1080, 1200],
    imageSizes: [32, 48, 64, 96, 128, 256, 384],
    qualities: [75],
  },
  // Sécurité (30/11/2026) : en-têtes HTTP de protection sur toutes les
  // pages — interdit d'afficher l'app dans le cadre d'un autre site
  // (clickjacking), force le HTTPS, empêche le navigateur de « deviner »
  // le type d'un fichier, et limite les infos transmises aux autres sites.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          { key: "Permissions-Policy", value: "geolocation=(), microphone=(), payment=(), usb=()" },
        ],
      },
    ];
  },
  poweredByHeader: false,
};

module.exports = nextConfig;
