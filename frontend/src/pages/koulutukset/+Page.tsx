import { useData } from "vike-react/useData";
import PageIntro from "@/layout/PageIntro";
import type { KoulutuksetPageData } from "@/pages/koulutukset/+data";
import ProgrammeList from "@/pages/koulutukset/ProgrammeList";

export default function SchoolsListPage() {
  const data = useData<KoulutuksetPageData>();
  return (
    <>
      <PageIntro description="Korkeakoulujen 1. ja 2. yhteishaussa olevat toteutukset." title="Koulutukset" />
      <ProgrammeList data={data} />
    </>
  );
}
