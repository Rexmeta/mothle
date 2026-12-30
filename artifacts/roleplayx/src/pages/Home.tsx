import { Landing } from "@/components/practice";
import { Visit } from "@/components/integrations";
import { FinalCTA } from "@/components/sections";
import { siteUrl } from "@/lib/config";
import { structuredData } from "@/lib/seo";
export default function Home() {
  return (
    <>
      <Visit kind="landing_visit" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: structuredData({
            "@type": "Organization",
            name: "RoleplayX",
            url: siteUrl,
          }),
        }}
      />
      <Landing lang="en" />
      <FinalCTA />
    </>
  );
}
