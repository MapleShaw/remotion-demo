"use client";

import { Player } from "@remotion/player";
import type { NextPage } from "next";
import React, { useMemo } from "react";
import { SnapMediaPromo } from "../../remotion/SnapMedia/Promo";
import { SnapPromoSchema } from "../../../types/snapmedia";

const SnapMediaPromoPage: NextPage = () => {
  const inputProps = useMemo(() => {
    return SnapPromoSchema.parse({
      primary: "#f472b6",
      logoPath: "/snapmedia-logo.png",
      screenshotPath: "/snapmedia-screen.png",
      tagline:
        "跨平台媒体下载工具，一键获取你喜爱的内容，快速 • 安全 • 多平台支持，SnapMedia - Media in a Snap!",
      // Use API route with Range support to avoid Content-Range errors in Player
      bgmUrl: "/api/static/audio/bgm.MP3",
      sfxUrl: "/api/static/audio/click.MP3",
    });
  }, []);

  return (
    <div>
      <div className="max-w-screen-md m-auto mb-5">
        <div className="overflow-hidden rounded-geist shadow-[0_0_200px_rgba(0,0,0,0.15)] mb-10 mt-16">
          <Player
            component={SnapMediaPromo}
            inputProps={inputProps}
            durationInFrames={450}
            fps={30}
            compositionHeight={720}
            compositionWidth={1280}
            style={{ width: "100%" }}
            controls
            autoPlay
            loop
          />
        </div>
      </div>
    </div>
  );
};

export default SnapMediaPromoPage;


