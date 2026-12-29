import React, { useEffect, useState } from 'react';
import type { PyRunResult } from '../lib/pyodideRunner';
import type { WorldThemeMode } from '../lib/threeHelpers';
import { Ch01BakeryLab2D } from './Ch01BakeryLab2D';
import {
  Ch02KonbiniShowcase2D,
  Ch05NightAvenueShowcase2D,
  Ch12BreakerBoxShowcase2D,
  Ch16RadarShowcase2D,
} from './scenes2d/ShowcaseScenes2D';
import {
  Ch03Cafe2D,
  Ch04DessertDelivery2D,
  type ChapterSceneProps,
} from './scenes2d/Stage1Scenes2D';
import {
  Ch06BusStation2D,
  Ch07BusShelter2D,
  Ch08PetStation2D,
  Ch09Cinema2D,
} from './scenes2d/Stage2Scenes2D';
import {
  Ch10RailStation2D,
  Ch11MakerWorkshop2D,
  Ch13Library2D,
  Ch14BikeStation2D,
} from './scenes2d/Stage3Scenes2D';
import {
  Ch15ParcelHub2D,
  Ch17WeatherStation2D,
  Ch18TechTower2D,
} from './scenes2d/Stage4Scenes2D';

export interface ChapterScene2DProps {
  chapterId: number;
  episodeId: number;
  guideStepIdx: number;
  liveRun: PyRunResult | null;
  ranCode: string;
  themeMode: WorldThemeMode;
  onClearLiveRun: () => void;
}

export const ChapterScene2D: React.FC<ChapterScene2DProps> = ({
  chapterId,
  episodeId,
  guideStepIdx,
  liveRun,
  ranCode,
  themeMode,
  onClearLiveRun,
}) => {
  const [animKey, setAnimKey] = useState(0);

  useEffect(() => {
    setAnimKey((k) => k + 1);
  }, [chapterId, episodeId, liveRun, ranCode]);

  if (chapterId === 1) {
    return (
      <Ch01BakeryLab2D
        episodeId={episodeId}
        guideStepIdx={guideStepIdx}
        liveRun={liveRun}
        ranCode={ranCode}
        themeMode={themeMode}
        onClearLiveRun={onClearLiveRun}
      />
    );
  }

  const shared: ChapterSceneProps = {
    chapterId,
    episodeId,
    liveRun,
    ranCode,
    themeMode,
    animKey,
    onReplay: () => {
      if (liveRun) setAnimKey((k) => k + 1);
      else onClearLiveRun();
    },
  };

  switch (chapterId) {
    case 2:
      return <Ch02KonbiniShowcase2D {...shared} />;
    case 3:
      return <Ch03Cafe2D {...shared} />;
    case 4:
      return <Ch04DessertDelivery2D {...shared} />;
    case 5:
      return <Ch05NightAvenueShowcase2D {...shared} />;
    case 6:
      return <Ch06BusStation2D {...shared} />;
    case 7:
      return <Ch07BusShelter2D {...shared} />;
    case 8:
      return <Ch08PetStation2D {...shared} />;
    case 9:
      return <Ch09Cinema2D {...shared} />;
    case 10:
      return <Ch10RailStation2D {...shared} />;
    case 11:
      return <Ch11MakerWorkshop2D {...shared} />;
    case 12:
      return <Ch12BreakerBoxShowcase2D {...shared} />;
    case 13:
      return <Ch13Library2D {...shared} />;
    case 14:
      return <Ch14BikeStation2D {...shared} />;
    case 15:
      return <Ch15ParcelHub2D {...shared} />;
    case 16:
      return <Ch16RadarShowcase2D {...shared} />;
    case 17:
      return <Ch17WeatherStation2D {...shared} />;
    case 18:
    default:
      return <Ch18TechTower2D {...shared} />;
  }
};
