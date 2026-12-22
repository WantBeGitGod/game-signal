// Only infer searchable facts from explicit store terminology. Editorial labels win.
const patterns: [RegExp,string[]][] = [
  [/(?<!配)音游|音乐游戏|(?<![快慢高低中变])节奏游戏|\brhythm[ -]games?\b/i, ["rhythm"]],
  [/派对游戏|party game/i, ["party"]],
  [/生存建造|生存建造沙盒|survival craft/i, ["wild"]],
  [/模拟经营|经营模拟|management sim/i, ["simulation", "sim"]],
  [/动作冒险|action.adventure/i, ["adv"]],
  [/第一人称射击|第三人称射击|first.person shooter|third.person shooter/i, ["gun"]],
  [/肉鸽|rogue.?li[kt]e/i, ["rogue"]],
  [/回合制|turn.based/i, ["turn"]],
  [/塔防|tower defense/i, ["def"]],
  [/增量游戏|incremental game/i, ["inc"]],
  [/真人互动影|互动电影|interactive movie/i, ["story"]],
  [/角色扮演|\bRPG\b/i, ["rpg"]]
]
const genres = new Map([["角色扮演","rpg"],["体育","sports"],["竞速","sports"],["策略","strategy"],["模拟","simulation"]])

export function finderDefaults({tags = [], description = "", genres: storeGenres = []}: {tags?:string[], description?:string, genres?:string[]}) {
  const rooms = []
  const feature = (name:string) => tags.includes(name)
  if (feature("单人")) rooms.push([1,1,"","","单人"])
  for (const [name, relation] of [["合作","c"],["玩家对战","v"]]) {
    const online = feature("在线"+name) || feature("线上"+name)
    const local = feature("同屏/分屏"+name)
    if (feature(name) || online || local)
      rooms.push([0,0,relation,(online?"n":"")+(local?"l":""),"支持人数待核实"])
  }
  if (feature("多人") && !rooms.some(room => room[1] !== 1))
    rooms.push([0,0,"","","组局信息待核实"])
  const direct = patterns.filter(([re])=>re.test(description)).flatMap(([,ids])=>ids)
  const store = storeGenres.map(g=>genres.get(g)).filter(Boolean)
  return { game: [...new Set([...direct, ...store])], rooms, provisional: true,
    noPrimary: !direct.length, service: null, horror: null }
}
