import { HAUT, type Haku } from "@/pages/yhteishaku-2027/haut";

const url = "https://yhteishaku.app/yhteishaku-2027/";
const description = "Korkeakoulujen ja toisen asteen yhteishaun hakuaikataulut vuonna 2027.";

function hakuDescription(haku: Haku) {
  const intro = haku.descriptionItems
    ? `${haku.description} ${haku.descriptionItems.join(", ")}`
    : haku.description;
  const schedule = haku.rows.map(([label, value]) => `${label}: ${value}`).join(". ");
  return `${intro} ${schedule}.`;
}

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "FAQPage",
      url,
      name: "Yhteishaku 2027",
      description,
      inLanguage: "fi",
      isPartOf: { "@id": "https://yhteishaku.app/#website" },
      mainEntity: HAUT.map((haku) => ({
        "@type": "Question",
        name: `Milloin on ${haku.title.charAt(0).toLowerCase()}${haku.title.slice(1)} 2027?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: hakuDescription(haku),
        },
      })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Yhteishaku.app", item: "https://yhteishaku.app/" },
        { "@type": "ListItem", position: 2, name: "Yhteishaku 2027", item: url },
      ],
    },
  ],
};

export function Head() {
  return (
    <>
      <meta content={description} name="description" />
      <link href={url} rel="canonical" />
      <meta content={url} property="og:url" />
      <meta content={description} property="og:description" />
      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
    </>
  );
}
