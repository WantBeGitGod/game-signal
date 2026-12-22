// Match a description of play AND the consequences of the player's repeated actions.
// Exclude comparisons, audience advice, store tags, review copy and private notes.
type Rule = { label: string; premise: RegExp; actions: RegExp[]; veto?: RegExp }
export const rules: Rule[] = [
  { label: "近战动作", premise: /剑术|武侠动作|动作冒险|近战/, actions: [/闪避|格挡|弹反/, /连招|出手|刀剑|破防|架势|反击/] },
  { label: "捉宠养成", premise: /捉宠|配种|收集.*生物|怪兽/, actions: [/捕捉|配种|孵|收集/, /战斗|队伍|出战|技能/] },
  { label: "球类竞技", premise: /排球|足球|篮球|橄榄球/, actions: [/击球|射门|传球|投篮|进攻/, /防守|攻防|接球|站位|跑位/] },
  { label: "多人派对", premise: /派对|捉迷藏/, actions: [/朋友|多人|玩家|联机|小队/, /出局|伪装|捣蛋|闯关|躲藏/] },
  { label: "生活模拟", premise: /生活模拟|农场|种田/, actions: [/作物|种植|照料|农场/, /家园|邻居|村民|小镇|制作/] },
  { label: "战术回合制", premise: /回合制/, actions: [/地形|掩体|站位/, /队员|小队|队友/] },
  { label: "开放世界驾驶", premise: /开放世界/, actions: [/车辆|驾驶/, /赛事|赛道/] },
  { label: "放置挂机", premise: /放置|挂机|任务栏|桌面角落|离线收益/,
    actions: [/自动(?:战斗|打怪|下本|刷怪|探索|狩猎)|离线.*(?:积累|收益)|持续(?:战斗|狩猎)|挂机刷怪|自己打怪/, /回来|回访|离线|关掉游戏|工作时|在工作|离开窗口|你去干别的|忙完|工作、学习|挂机收益/, /装备|材料|资源|收益|升级|培养|战利品|成长|远征队/],
    veto: /主动式放置|非闲置|不能挂机|无法挂机|并非放置|不是放置|不支持挂机/ },
  { label: "类肉鸽", premise: /肉鸽|肉鸽莱克|rogue[ -]?li[kt]e/i,
    actions: [/随机|每局|本局|开局|每轮|一轮轮|这一局|遭遇|本轮|重开|闯关|一局局/, /强化|道具|组合|构筑|搭配|分支|流派|进化|成长/],
    veto: /(?:不是|并非|没有|不含|取消了?)(?:一款|传统|典型的?)?(?:肉鸽|类肉鸽|rogue)/i },
  { label: "类吸血鬼幸存者", premise: /怪潮|尸潮|成群|敌群|兽潮|割草|幸存者类/,
    actions: [/移动|走位|躲避|避开/, /升级|强化|战斗中获得成长/, /组合|配合|进化|合成/, /撑过|支撑更久|存活|坚持|生存/],
    veto: /布置防线|回合制|自走棋|管理防线/ },
  { label: "增量成长", premise: /增量|incremental|主动式放置/i, actions: [/升级|解锁|投入|upgrade/i, /资源|效率|收益|收入|赚|产出|钱/] },
  { label: "刷宝配装", premise: /刷宝|刷装|打怪捡装|掉落/, actions: [/换装|搭配|装备搭|配置|配装|换装备|Build|技能组合/i,/装备|武器|护甲|词条/] },
  { label: "搜打撤", premise: /搜打撤|撤离|撤出/, actions: [/搜刮|搜资源|战利品|物资/,/损失|带出|撤离|带走/] },
  { label: "工厂自动化", premise: /工厂|产线/, actions: [/传送带|流水线|物流|自动化/, /原料|加工|矿物|生产|矿石/] },
  { label: "生存建造", premise: /生存/, actions: [/基地|建造|庇护所|盖家|避难所|搭建/,/搜集|收集|采集|材料|资源|制作|采矿/] },
  { label: "模拟经营", premise: /经营|管理模拟|经理|运营|农场生活/, actions: [/收入|预算|训练|生产链|利润|合同|员工|资金|游客|顾客|成本|账单|客流|种植|招募/,/安排|建设|管理|培养|扩张|雇|经营|规划|种植/] },
  { label: "合作解谜", premise: /合作|联机|小队|朋友|协作/, actions: [/谜|线索|拆弹|密码/,/信息|沟通|传递|分工|交流|说话|描述/] },
  { label: "动作角色扮演", premise: /动作\s*(?:RPG|角色扮演)|ARPG/i, actions: [/闪避|攻击|战斗|打怪|近战/,/技能|装备|成长|强化|武器/] },
  { label: "战术射击", premise: /FPS|军事射击|第一人称射击|战术射击|掩体交火/i, actions: [/队友|小队|团队|据点|控制区|掩体|阵地/,/推进|占领|交火|争夺|压制|掩护/] }
]

export function classify(position: string, loop: string[], description = "") {
  // Keep the structured account intact. Never combine fragments from different editions.
  const premise = position || description
  const text = [premise,...loop].join(" ")
  return rules.filter(rule => rule.premise.test(premise) && !rule.veto?.test(text)
    && rule.actions.every(pattern => pattern.test(text))
    && (!loop.length || rule.actions.some(pattern => pattern.test(loop.join(" "))))
  ).map(rule => rule.label)
}

// Deliberate corrections are keyed by the canonical AppID. [] suppresses an incorrect match.
export const editorialLabels: Record<string, string[]> = {
  "4282500": ["音游"]
}

// A published passage may supply a missing mechanism. Require corroboration of the
// existing premise, never infer a genre from a named comparison in the article.
export function supplement(base: string[], premise: string, article: string) {
  const paragraphs = article.split(/\r?\n/).filter(p => !/^#|^---|^\w+:/.test(p) && !/相比|对比|竞品/.test(p))
  const out = new Set(base)
  if (/肉鸽|rogue[ -]?li[kt]e/i.test(premise) && !/不是|并非|取消/.test(premise)
      && paragraphs.some(p => /随机掉落|随机事件|局内随机/.test(p) && /组件|装备|道具|组合|构筑/.test(p))) out.add("类肉鸽")
  if (/放置|挂机|任务栏/.test(premise) && !/主动式|不能挂机|非闲置|无法挂机|不是放置|不支持挂机/.test(premise)
      && paragraphs.some(p => /自动战斗/.test(p) && /在工作|离开窗口|离线收益/.test(p) && /装备|开箱|收益/.test(p))) out.add("放置挂机")
  if (out.has("类肉鸽") && paragraphs.some(p => /背包/.test(p) && /格子|相邻|摆放/.test(p) && /构筑|Build|组合/.test(p))) out.add("背包构筑")
  return [...out]
}
