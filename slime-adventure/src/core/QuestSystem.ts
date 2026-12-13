export type QuestType = 'UPGRADE_ANY' | 'KILL_MONSTERS' | 'GACHA_PULL' | 'ENHANCE_ANY' | 'REACH_STAGE';

export interface ActiveQuestView {
  index: number;
  title: string;
  type: QuestType;
  progress: number;
  target: number;
  gemReward: number;
  completed: boolean;
}

export interface QuestSaveData {
  index: number;
  progress: number;
}

interface QuestTemplate {
  type: QuestType;
  target: number;
  gemReward: number;
  title: (target: number) => string;
}

const INTRO_QUESTS: QuestTemplate[] = [
  { type: 'UPGRADE_ANY', target: 5, gemReward: 300, title: (t) => `升级任意属性 ${t} 次` },
  { type: 'KILL_MONSTERS', target: 10, gemReward: 350, title: (t) => `击败 ${t} 只怪物` },
  { type: 'GACHA_PULL', target: 11, gemReward: 400, title: (t) => `在商店抽卡 ${t} 次` },
  { type: 'ENHANCE_ANY', target: 1, gemReward: 400, title: () => `使用「一键强化」1 次` },
  { type: 'REACH_STAGE', target: 2, gemReward: 500, title: (t) => `推进至关卡 1-${t}` },
  { type: 'UPGRADE_ANY', target: 15, gemReward: 400, title: (t) => `升级任意属性 ${t} 次` },
  { type: 'GACHA_PULL', target: 11, gemReward: 450, title: (t) => `在商店抽卡 ${t} 次` },
  { type: 'REACH_STAGE', target: 4, gemReward: 600, title: (t) => `推进至关卡 1-${t}` },
];

export class QuestSystem {
  public index = 0;
  public progress = 0;

  constructor(saved?: QuestSaveData | null) {
    if (saved) {
      this.index = Math.max(0, Math.floor(saved.index || 0));
      this.progress = Math.max(0, Math.floor(saved.progress || 0));
    }
  }

  public exportSave(): QuestSaveData {
    return { index: this.index, progress: this.progress };
  }

  public getCurrentQuest(currentStageIndex: number): ActiveQuestView {
    const tpl = this.getTemplate(this.index);
    const effectiveProgress =
      tpl.type === 'REACH_STAGE' ? Math.max(this.progress, currentStageIndex) : this.progress;
    return {
      index: this.index + 1,
      title: tpl.title(tpl.target),
      type: tpl.type,
      progress: Math.min(effectiveProgress, tpl.target),
      target: tpl.target,
      gemReward: tpl.gemReward,
      completed: effectiveProgress >= tpl.target,
    };
  }

  public record(type: QuestType, amount = 1): void {
    const tpl = this.getTemplate(this.index);
    if (tpl.type !== type) return;
    if (type === 'REACH_STAGE') {
      this.progress = Math.max(this.progress, amount);
    } else {
      this.progress += amount;
    }
  }

  public claim(currentStageIndex: number): number {
    const view = this.getCurrentQuest(currentStageIndex);
    if (!view.completed) return 0;
    this.index += 1;
    this.progress = 0;
    return view.gemReward;
  }

  private getTemplate(idx: number): QuestTemplate {
    if (idx < INTRO_QUESTS.length) return INTRO_QUESTS[idx];
    const loopStep = idx - INTRO_QUESTS.length;
    const cycle = loopStep % 4;
    const tier = Math.floor(loopStep / 4) + 1;
    if (cycle === 0) {
      const target = 20 + tier * 10;
      return { type: 'KILL_MONSTERS', target, gemReward: 350 + tier * 50, title: (t) => `击败 ${t} 只怪物` };
    }
    if (cycle === 1) {
      const target = 15 + tier * 10;
      return { type: 'UPGRADE_ANY', target, gemReward: 350 + tier * 50, title: (t) => `升级任意属性 ${t} 次` };
    }
    if (cycle === 2) {
      return { type: 'GACHA_PULL', target: 11, gemReward: 450 + tier * 50, title: (t) => `在商店抽卡 ${t} 次` };
    }
    const stageTarget = 4 + tier * 2;
    const chap = Math.floor((stageTarget - 1) / 10) + 1;
    const sub = ((stageTarget - 1) % 10) + 1;
    return {
      type: 'REACH_STAGE',
      target: stageTarget,
      gemReward: 600 + tier * 100,
      title: () => `推进至关卡 ${chap}-${sub}`,
    };
  }
}
