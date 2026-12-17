import {
  Boxes,
  CodeXml,
  Compass,
  Focus,
  Layers,
  MousePointerClick,
  Palette,
  PenTool,
  Server,
  ShieldCheck,
  Sparkles,
  UserRound,
  type LucideIcon,
} from "lucide-react";

import type { AboutIntroItemId, AboutSkillCategoryId, AboutToolCategoryId } from "@/data/about";

export const aboutIntroIcons: Record<AboutIntroItemId, LucideIcon> = {
  who: UserRound,
  what: Layers,
  approach: Compass,
  focus: Focus,
};

export const aboutSkillIcons: Record<AboutSkillCategoryId, LucideIcon> = {
  "ui-ux-design": Palette,
  "frontend-development": CodeXml,
  "backend-development": Server,
  "creative-development": Sparkles,
  "software-engineering": Boxes,
};

export const aboutToolIcons: Record<AboutToolCategoryId, LucideIcon> = {
  design: PenTool,
  frontend: CodeXml,
  interaction: MousePointerClick,
  quality: ShieldCheck,
  backend: Server,
};
