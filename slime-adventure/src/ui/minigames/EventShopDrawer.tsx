import { BattleEngine } from '../../core/BattleEngine';
import { EVENT_SHOP_CATALOG } from '../../core/EventScheduler';
import { Coins, Sparkles } from '../GameIcons';

interface EventShopDrawerProps {
  engine: BattleEngine;
  onMutate: (msg?: string) => void;
  onClose: () => void;
}

export function EventShopDrawer({ engine, onMutate, onClose }: EventShopDrawerProps) {
  const es = engine.eventScheduler;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0 }}>活动兑换商店</h3>
          <span className="gacha-lv-badge">
            <Coins size={12} /> 活动币 {es.eventTokens}
          </span>
        </div>

        <div className="panel-scroll" style={{ maxHeight: 360 }}>
          {EVENT_SHOP_CATALOG.map((item) => {
            const bought = es.eventShopBought[item.id] || 0;
            const soldOut = bought >= item.limit;
            const affordable = es.eventTokens >= item.costTokens;
            return (
              <div key={item.id} className="dungeon-card" style={{ padding: '8px 10px' }}>
                <div className="dungeon-info">
                  <div className="dungeon-head">
                    <span className="dungeon-name">{item.name}</span>
                    <span className="stat-lv">
                      限购 {bought}/{item.limit}
                    </span>
                  </div>
                  <div className="dungeon-sub">
                    {item.rewardType === 'slime' ? (
                      <>
                        <Sparkles size={11} /> 限定史莱姆解锁/升阶
                      </>
                    ) : (
                      `每次兑换获得 ×${item.amount}`
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  className={`mini-action-btn ${!soldOut && affordable ? 'primary' : 'secondary'}`}
                  disabled={soldOut || !affordable}
                  onClick={() => onMutate(engine.buyEventShopItem(item.id).msg)}
                >
                  {soldOut ? '已售罄' : <><Coins size={12} /> {item.costTokens}</>}
                </button>
              </div>
            );
          })}
        </div>

        <button type="button" className="mini-action-btn secondary full-w" onClick={onClose}>
          关闭商店
        </button>
      </div>
    </div>
  );
}
