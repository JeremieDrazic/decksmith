export type FoilFinish = 'nonfoil' | 'traditional' | 'etched' | 'surge' | 'galaxy';
export type FoilMask = 'surface' | 'frame' | 'art';
export type FoilSample = 'pool' | 'titan';
export type FoilNumericControl = 'yaw' | 'pitch' | 'light' | 'elevation' | 'strength' | 'zoom';
export type FoilState = Record<FoilNumericControl, number> & {
  finish: FoilFinish;
  mask: FoilMask;
  sample: FoilSample;
  showMask: boolean;
  comparing: boolean;
};
export type FoilAction =
  | { type: 'adjust'; key: FoilNumericControl; value: number }
  | { type: 'finish'; value: FoilFinish }
  | { type: 'mask'; value: FoilMask }
  | { type: 'sample'; value: FoilSample }
  | { type: 'reset' | 'compare' | 'showMask' };

export type FoilReference = {
  name: string;
  image: string;
  fallbackImage?: string;
  imageSize?: readonly [number, number];
  windows?: {
    art: readonly [number, number, number, number];
    text: readonly [number, number, number, number];
  };
};
