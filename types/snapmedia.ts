import { z } from "zod";

export const SnapPromoSchema = z.object({
  tagline: z.string().default("一站式多平台多媒体下载与分发"),
  features: z
    .array(z.string())
    .default([
      "支持 15+ 平台的多媒体下载",
      "批量下载与自动归档",
      "智能解析不同清晰度与音轨",
      "自动生成封面与命名规则",
      "加速与断点续传",
      "团队协作与权限管理",
    ]),
  primary: z.string().default("#6C5CE7"),
  secondary: z.string().default("#00D1FF"),
  siteUrl: z.string().default("snapmedia.app"),
  bgmUrl: z.string().optional(),
  sfxUrl: z.string().optional(),
  platformIcons: z
    .array(z.object({ name: z.string(), src: z.string() }))
    .optional(),
  bpm: z.number().default(100),
  beatOffset: z.number().default(0),
});

export type SnapPromoInput = z.infer<typeof SnapPromoSchema>;


