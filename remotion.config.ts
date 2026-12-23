import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setCodec('h264');
Config.setCrf(17);
Config.setColorSpace('bt709');
Config.setAudioCodec('aac');
Config.setAudioBitrate('320k');
// MapLibre needs WebGL2. "angle" uses the GPU; on servers without one set REMOTION_GL=swangle.
Config.setChromiumOpenGlRenderer((process.env.REMOTION_GL as 'angle' | 'swangle' | undefined) ?? 'angle');
if (process.env.REMOTION_BROWSER) Config.setBrowserExecutable(process.env.REMOTION_BROWSER);
Config.overrideWebpackConfig((c) => ({
  ...c,
  module: {...c.module, rules: [...(c.module?.rules ?? []), {test: /\.m?[jt]sx?$/, resolve: {fullySpecified: false}}]},
}));
