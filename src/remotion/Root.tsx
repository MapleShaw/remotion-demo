import { Composition } from "remotion";
import { Main } from "./MyComp/Main";
import {
  COMP_NAME,
  defaultMyCompProps,
  DURATION_IN_FRAMES,
  VIDEO_FPS,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
} from "../../types/constants";
import { NextLogo } from "./MyComp/NextLogo";
import { SnapMediaPromo } from "./SnapMedia/Promo";
import { SnapPromoSchema } from "../../types/snapmedia";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id={COMP_NAME}
        component={Main}
        durationInFrames={DURATION_IN_FRAMES}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
        defaultProps={defaultMyCompProps}
      />
      <Composition
        id="NextLogo"
        component={NextLogo}
        durationInFrames={300}
        fps={30}
        width={140}
        height={140}
        defaultProps={{
          outProgress: 0,
        }}
      />
      <Composition
        id="SnapMediaPromo"
        component={SnapMediaPromo}
        durationInFrames={450}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
        defaultProps={SnapPromoSchema.parse({
          primary: "#f472b6",
          logoPath: "/snapmedia-logo.png",
          screenshotPath: "/snapmedia-screen.png",
          tagline: "跨平台媒体下载工具，一键获取你喜爱的内容，快速 • 安全 • 多平台支持，SnapMedia - Media in a Snap!",
        })}
      />
    </>
  );
};
