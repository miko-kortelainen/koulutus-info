import { Badge, Card, HStack, Link, Stack, Text } from "@chakra-ui/react";
import type { IconType } from "react-icons";
import { HiOutlineArrowRight } from "react-icons/hi";

import { COLORS } from "@/theme";

export interface QuickLinkCardProps {
  href: string;
  label: string;
  description: string;
  icon: IconType;
  ctaLabel?: string;
}

export default function QuickLinkCard({ href, label, description, icon: Icon, ctaLabel }: QuickLinkCardProps) {
  return (
    <Card.Root alignItems="start" asChild bg="bg.panel" borderColor="brand" size="sm">
      <Link _hover={{ textDecoration: "none" }} href={href}>
        <Card.Body alignItems="center" flexDirection="row" gap={4} justifyContent="space-between" width="100%">
          <Stack alignItems="start" gap={0}>
            <HStack gap={2}>
              <Icon color={COLORS.accentFg} size="1rem" />
              <Text fontWeight="semibold" letterSpacing="wide">
                {label}
              </Text>
              {ctaLabel ? (
                <Badge bg="brand" color="brand.fg" flexShrink={0} size="sm">
                  {ctaLabel}
                </Badge>
              ) : null}
            </HStack>
            <Text fontSize="sm">
              {description}
            </Text>
          </Stack>
          <HiOutlineArrowRight aria-hidden color={COLORS.accentFg} size="1.5rem" style={{ flexShrink: 0 }} />
        </Card.Body>
      </Link>
    </Card.Root>
  );
}
