import { useData } from "vike-react/useData";
import { TOINEN_ASTE_PROGRAMMES_YEAR } from "@/config/toinenAsteProgrammes";
import PageIntro from "@/layout/PageIntro";
import ProgrammeList from "@/pages/koulutukset/ProgrammeList";
import type { CurrentProgramsResponse } from "@/types.gen";

export default function ToinenAsteKoulutuksetPage() {
  const data = useData<CurrentProgramsResponse>();
  return (
    <>
      <PageIntro
        description={`Vuoden ${TOINEN_ASTE_PROGRAMMES_YEAR} yhteishaun lukiolinjat ja ammatilliset perustutkinnot.`}
        title="Toisen asteen koulutukset"
      />
      <ProgrammeList data={data} />
    </>
  );
}
