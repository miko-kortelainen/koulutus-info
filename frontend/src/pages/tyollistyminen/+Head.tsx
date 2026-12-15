const description =
  "Katso korkeakouluista valmistuneiden työllistyminen ja mediaanipalkat tutkinnoittain vuosi valmistumisen jälkeen.";

export function Head() {
  return (
    <>
      <meta content={description} name="description" />
      <link href="https://yhteishaku.app/tyollistyminen/" rel="canonical" />
      <meta content="https://yhteishaku.app/tyollistyminen/" property="og:url" />
      <meta content={description} property="og:description" />
    </>
  );
}
