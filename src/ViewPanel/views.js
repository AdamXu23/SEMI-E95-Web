import jobs from './Jobs/views.js';
import system from './System/views.js';
import datalog from './Datalog/views.js';
import recipes from './Recipes/views.js';
import setup from './Setup/views.js';
import alarms from './Alarms/views.js';
import help from './Help/views.js';

export const viewsByPage = {
  生產: jobs,
  系統: system,
  紀錄: datalog,
  配方: recipes,
  設定: setup,
  警報: alarms,
  說明: help,
};
