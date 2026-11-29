import { Link } from "@chakra-ui/react";
import { useData } from "vike-react/useData";
import { LUKIO_KESKIARVOT_YEAR } from "@/config/lukioKeskiarvot";
import PageContainer from "@/layout/PageContainer";
import PageIntro from "@/layout/PageIntro";
import type { LukioSchoolPageData } from "@/pages/lukiot/@slug/+data";
import LukioSchoolCard from "@/pages/lukiot/components/LukioSchoolCard";

export default function LukioSchoolPage() {
  const { schoolName, entries } = useData<LukioSchoolPageData>();

  return (
    <>
      <PageIntro
        description={
          <>
            Yleislinjan pisteraja vastaa lukuaineiden keskiarvoa.
            <br />
            Erityislinjojen pisteytyksessä on yleensä mukana myös lisänäyttö, pääsykoe tai painotettu arvosana.
          </>
        }
        title={`${schoolName} keskiarvot ${LUKIO_KESKIARVOT_YEAR}`}
      />
      <PageContainer align="flex-start">
        <Link
          fontSize="sm"
          href="/lukiot/"
          textDecoration="underline"
          textDecorationColor="fg.accent"
          textDecorationStyle="dotted"
        >
          Katso muiden lukioiden keskiarvorajat
        </Link>
        <LukioSchoolCard entries={entries} koulu={schoolName} />
      </PageContainer>
    </>
  );
}
