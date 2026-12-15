const url = "https://yhteishaku.app/yhteishakulaskuri/";
const description =
  "Laske peruskoulun päättötodistuksen lukuaineiden keskiarvo lukioon ja yhteishaun valintapisteet ammatilliseen koulutukseen.";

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
