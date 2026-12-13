import { BattleEngine } from '../../core/BattleEngine';
import { DeepSeaFlipMinigamePage } from './DeepSeaFlipMinigamePage';
import { DragonEggMinigamePage } from './DragonEggMinigamePage';
import { GoblinFestivalPage } from './GoblinFestivalPage';
import { MiningMinigamePage } from './MiningMinigamePage';
import { MonopolyMinigamePage } from './MonopolyMinigamePage';
import { VillageMinigamePage } from './VillageMinigamePage';

export type MinigameId =
  | 'mine'
  | 'village'
  | 'star_monopoly'
  | 'deep_sea_flip'
  | 'goblin_festival'
  | 'dragon_celebration';

interface MinigameOverlayProps {
  id: MinigameId;
  engine: BattleEngine;
  onMutate: (msg?: string) => void;
  onClose: () => void;
}

export function MinigameOverlay({ id, engine, onMutate, onClose }: MinigameOverlayProps) {
  if (id === 'mine') {
    return <MiningMinigamePage engine={engine} onMutate={onMutate} onClose={onClose} />;
  }
  if (id === 'village') {
    return <VillageMinigamePage engine={engine} onMutate={onMutate} onClose={onClose} />;
  }
  if (id === 'star_monopoly') {
    return <MonopolyMinigamePage engine={engine} onMutate={onMutate} onClose={onClose} />;
  }
  if (id === 'deep_sea_flip') {
    return <DeepSeaFlipMinigamePage engine={engine} onMutate={onMutate} onClose={onClose} />;
  }
  if (id === 'goblin_festival') {
    return <GoblinFestivalPage engine={engine} onMutate={onMutate} onClose={onClose} />;
  }
  return <DragonEggMinigamePage engine={engine} onMutate={onMutate} onClose={onClose} />;
}
