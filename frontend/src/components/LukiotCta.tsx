import { Button } from "@chakra-ui/react";
import { HiOutlineAcademicCap, HiOutlineArrowRight } from "react-icons/hi";

export default function LukiotCta({ fullWidth = false }: { fullWidth?: boolean }) {
  return (
    <Button
      _active={{ transform: "scale(0.96)" }}
      alignSelf={fullWidth ? undefined : { md: "flex-start" }}
      asChild
      layerStyle="primaryCta"
      size={{ base: "xs", md: "sm" }}
      transitionDuration="0.15s"
      transitionProperty="transform, background-color, color"
      transitionTimingFunction="ease-out"
      variant="solid"
      width={fullWidth ? "full" : { base: "full", md: "auto" }}
    >
      <a href="/lukiot/">
        <HiOutlineAcademicCap aria-hidden="true" />
        Katso lukioiden keskiarvorajat
        <HiOutlineArrowRight aria-hidden="true" />
      </a>
    </Button>
  );
}
