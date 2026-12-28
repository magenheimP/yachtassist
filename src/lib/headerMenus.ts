import { useTranslations } from "next-intl";
import {
  BagIcon,
  CarIcon,
  ChatIcon,
  ForumIcon,
  UsersIcon,
  WrenchIcon,
} from "@/components/icons";
import { HUB_SECTIONS } from "@/lib/hub";
import { TRIAL } from "@/lib/trial";

// The header's dropdowns, one for each part of the site. Used by HeaderMenu
// (desktop) and MobileMenu (phones, tablets). Outside the trial, Community is a
// plain link instead, as it has nothing to choose from yet.
export type HeaderMenuKey = "guide" | "services" | "community";
export const HEADER_MENUS: readonly HeaderMenuKey[] = TRIAL
  ? ["guide", "services", "community"]
  : ["guide", "services"];

type HeaderMenuItem = {
  href: string;
  label: string;
  description: string;
  icon: (props: { className?: string }) => React.ReactNode;
  soon?: boolean;
};

export function useHeaderMenuItems(): Record<HeaderMenuKey, HeaderMenuItem[]> {
  const nav = useTranslations("Nav");
  const hub = useTranslations("Hub");
  return {
    guide: HUB_SECTIONS.map(({ key, href, icon, soon }) => ({
      href,
      icon,
      soon,
      label: hub(`${key}Tab`),
      description: hub(`${key}TabDescription`),
    })),
    services: [
      {
        href: "/contractors",
        icon: WrenchIcon,
        label: nav("contractors"),
        description: nav("contractorsDescription"),
      },
      {
        href: "/supplies",
        icon: BagIcon,
        label: nav("supplies"),
        description: nav("suppliesDescription"),
      },
      ...(TRIAL
        ? [
            {
              href: "/transfers",
              icon: CarIcon,
              label: nav("transfers"),
              description: nav("transfersDescription"),
            },
          ]
        : []),
      {
        href: "/port-agents",
        icon: UsersIcon,
        label: nav("portAgents"),
        description: nav("portAgentsDescription"),
      },
    ],
    community: [
      {
        href: "/community/forum",
        icon: ForumIcon,
        label: nav("forum"),
        description: nav("forumDescription"),
      },
      {
        href: "/community/chat",
        icon: ChatIcon,
        label: nav("chat"),
        description: nav("chatDescription"),
      },
    ],
  };
}
