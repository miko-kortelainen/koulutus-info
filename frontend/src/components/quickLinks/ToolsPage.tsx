import {
  HiOutlineBookOpen,
  HiOutlineBriefcase,
  HiOutlineChartBar,
  HiOutlineMap,
  HiOutlineScale,
  HiOutlineTrendingUp,
} from "react-icons/hi";
import QuickLinkTabs from "@/components/quickLinks/QuickLinkTabs";
import { quickLinkSections } from "@/components/quickLinks/quickLinks";
import useEducationLevel from "@/components/quickLinks/useEducationLevel";

const trendit = {
  href: "/trendit/",
  label: "trendit",
  description: "Katso suosituimmat alat ja koulut",
  icon: HiOutlineTrendingUp,
};

const sections = [
  quickLinkSections[0],
  {
    ...quickLinkSections[1],
    links: [
      ...quickLinkSections[1].links.slice(0, 4),
      {
        href: "/amk-puntari/",
        label: "amk-puntari",
        description: "Vertaa tutkintojen opiskelijatyytyväisyyttä",
        icon: HiOutlineScale,
        ctaLabel: "uusi ominaisuus!",
      },
      ...quickLinkSections[1].links.slice(4),
      {
        href: "/tyollistyminen/",
        label: "työllistyminen ja palkat",
        description: "Vertaa tutkintojen työllistymistä ja palkkoja",
        icon: HiOutlineBriefcase,
      },
      {
        href: "/ennakointi/",
        label: "ennakointi",
        description: "Tutki tulevaisuuden koulutustarpeita",
        icon: HiOutlineTrendingUp,
      },
      trendit,
      {
        href: "/hakijaprofiili/",
        label: "hakijaprofiili",
        description: "Tutki hakijoiden taustatietoja",
        icon: HiOutlineChartBar,
      },
      {
        href: "/polkuopinnot/",
        label: "polkuopinnot",
        description: "Tutustu AMK-polkuopintoihin",
        icon: HiOutlineMap,
      },
      { href: "/oppaat/", label: "oppaat", description: "Tutustu valintatapojen oppaisiin", icon: HiOutlineBookOpen },
    ],
  },
];

export default function ToolsPage({
  rememberSelection = false,
  hideOmaHakulista = false,
}: {
  rememberSelection?: boolean;
  hideOmaHakulista?: boolean;
}) {
  const [section, selectSection] = useEducationLevel(rememberSelection);
  const visibleSections = hideOmaHakulista
    ? sections.map((item) => ({ ...item, links: item.links.filter((link) => link.href !== "/oma-hakulista/") }))
    : sections;

  return <QuickLinkTabs onValueChange={selectSection} sections={visibleSections} value={section} />;
}
