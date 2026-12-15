import { useData } from "vike-react/useData";
import ProgrammeList from "@/components/ProgrammeList";
import { TOINEN_ASTE_PROGRAMMES_YEAR } from "@/config/toinenAsteProgrammes";
import PageContainer from "@/layout/PageContainer";
import PageIntro from "@/layout/PageIntro";
import type { CurrentProgramsResponse } from "@/types.gen";

export default function ToinenAsteKoulutuksetPage() {
  const data = useData<CurrentProgramsResponse>();
  return (
    <>
      <PageIntro
        description={`Vuoden ${TOINEN_ASTE_PROGRAMMES_YEAR} yhteishaun lukiolinjat ja ammatilliset perustutkinnot.`}
        title="Toisen asteen koulutukset"
      />
      <PageContainer align="flex-start">
        <ProgrammeList data={data} />
      </PageContainer>
    </>
  );
}
