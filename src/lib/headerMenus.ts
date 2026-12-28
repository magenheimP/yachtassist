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

// The header's dropdowns, one for each part of the site. Used by HeaderMenu (desktop) and MobileMenu (phones, tablets).
export const HEADER_MENUS = ["guide", "services", "community"] as const;
export type HeaderMenuKey = (typeof HEADER_MENUS)[number];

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
      {
        href: "/transfers",
        icon: CarIcon,
        label: nav("transfers"),
        description: nav("transfersDescription"),
      },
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
