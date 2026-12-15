import { Button } from "@chakra-ui/react";
import { HiOutlineAcademicCap, HiOutlineArrowRight } from "react-icons/hi";

export default function KoulutuksetCta({ toinenAste = false }: { toinenAste?: boolean }) {
  return (
    <Button
      _active={{ transform: "scale(0.96)" }}
      alignSelf={{ md: "flex-start" }}
      asChild
      layerStyle="primaryCta"
      size={{ base: "xs", md: "sm" }}
      transitionDuration="0.15s"
      transitionProperty="transform, background-color, color"
      transitionTimingFunction="ease-out"
      variant="solid"
      width={{ base: "full", md: "auto" }}
    >
      <a
        href={toinenAste ? "/koulutukset/toinen-aste/" : "/koulutukset/"}
        onClick={() => window.sa_event?.("open_koulutukset")}
      >
        <HiOutlineAcademicCap aria-hidden="true" />
        Näytä koulutukset
        <HiOutlineArrowRight aria-hidden="true" />
      </a>
    </Button>
  );
}
