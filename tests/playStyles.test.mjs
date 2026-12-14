import { test } from "node:test"
import assert from "node:assert/strict"
import { classify } from "../utils/playStyles.ts"
test("playing through a crowd requires evasion, survival and evolving choices", () => {
  assert.deepEqual(classify("尸潮生存", ["移动避开敌人，战斗中获得成长，组合武器，撑过下一波。"]),["类吸血鬼幸存者"])
  assert.deepEqual(classify("吸血鬼农场", ["种菜，采收。"]),[])
  assert.deepEqual(classify("尸潮生存", ["布置防线，升级组合，移动炮塔撑过一波"]),[])
})
test("automatic combat is not sufficient for idling, and the two loops can coexist", () => {
  assert.deepEqual(classify("肉鸽自走棋",["每局小队自动战斗，随机强化英雄组成流派"]),["类肉鸽"])
  assert.deepEqual(classify("桌面放置",["自动打怪，回来调整装备"]),["放置挂机"])
  assert.deepEqual(classify("主动式放置",["升级提升收入效率"]),["增量成长"])
  assert.deepEqual(classify("桌面放置肉鸽",["每局自动打怪，回来调整装备与随机组合"]),["放置挂机","类肉鸽"])
  assert.deepEqual(classify("放置",["回合制"],"挂机刷怪，工作时收装备"),[])
})
import { supplement } from "../utils/playStyles.ts"
test("article evidence requires a matching premise and co-located mechanisms", () => {
  const passage = "随机事件补齐组件，最终完成组合。"
  assert.deepEqual(supplement([], "动作冒险", passage), [])
  assert.deepEqual(supplement([], "Roguelite", passage), ["类肉鸽"])
  assert.deepEqual(supplement([], "放置", "自动战斗\n离开窗口后开箱"), [])
})
