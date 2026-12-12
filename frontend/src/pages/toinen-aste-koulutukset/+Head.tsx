import { TOINEN_ASTE_PROGRAMMES_YEAR } from "@/config/toinenAsteProgrammes";

const url = "https://yhteishaku.app/koulutukset/toinen-aste/";
const description = `Etsi vuoden ${TOINEN_ASTE_PROGRAMMES_YEAR} yhteishaun lukiolinjoja ja ammatillisia perustutkintoja koulun ja kunnan mukaan. Tallenna kiinnostavat koulutukset omalle hakulistalle.`;

export function Head() {
  return (
    <>
      <meta content={description} name="description" />
      <link href={url} rel="canonical" />
      <meta content={url} property="og:url" />
      <meta content={description} property="og:description" />
    </>
  );
}
