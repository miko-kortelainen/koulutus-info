import { useData } from "vike-react/useData";
import ProgrammeList from "@/components/ProgrammeList";
import PageContainer from "@/layout/PageContainer";
import PageIntro from "@/layout/PageIntro";
import type { KoulutuksetPageData } from "@/pages/koulutukset/+data";

export default function SchoolsListPage() {
  const data = useData<KoulutuksetPageData>();
  return (
    <>
      <PageIntro description="Korkeakoulujen 1. ja 2. yhteishaussa olevat toteutukset." title="Koulutukset" />
      <PageContainer align="flex-start">
        <ProgrammeList data={data} />
      </PageContainer>
    </>
  );
}
