import { Boxes, CodeXml, LayoutTemplate, Palette, Server, type LucideIcon } from "lucide-react";

import type { ServiceId } from "@/data/services";

export const serviceIcons: Record<ServiceId, LucideIcon> = {
  "web-design": LayoutTemplate,
  "ui-ux-design": Palette,
  "frontend-development": CodeXml,
  "backend-development": Server,
  "software-engineering": Boxes,
};
