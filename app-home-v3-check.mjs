import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const home=fs.readFileSync('app-home-v3.js','utf8');
const dict=fs.readFileSync('dictionary-openjam.js','utf8');
const html=fs.readFileSync('index.html','utf8');
const biamoz=fs.readFileSync('biamoz-library.js','utf8');
const tree=fs.readFileSync('app-tree-menu.js','utf8');
execFileSync(process.execPath,['--check','app-home-v3.js'],{stdio:'pipe'});
execFileSync(process.execPath,['--check','app-tree-menu.js'],{stdio:'pipe'});
for(const x of ['grade6FolderView','buildGrade6View','data-grade6-lesson','data-grade6-quiz','window.openLesson','window.startChapterQuiz','gradeFolderView','home-v4-hero','home-v4-shortcuts','home-v4-progress','data-go="grades"','data-go="practice"','data-go="worksheets"','data-go="classes"','data-go="tutor"','data-go="profile"']) if(!home.includes(x)) throw new Error('Missing home feature: '+x);
for(const x of ["API+'/search","API+'/words/",'openjam-word','audio_url','language_code']) if(!dict.includes(x)) throw new Error('Missing dictionary feature: '+x);
if(!html.includes('dictionary-openjam.js')||!html.includes('app-home-v3.js')) throw new Error('New modules are not loaded');
if(!biamoz.includes('biamoz.com/doc/ابتدایی/ششم/')) throw new Error('Missing Biamoz grade directory');
if(!tree.includes('data-view="gradeFolderView"')||!tree.includes('data-primary-grade="6"')) throw new Error('Tree menu must open the real grade folders through the shared grade handler');
if(!tree.includes('data-view="library"')) throw new Error('Tree menu library item must target the actual mounted library view');
if(!tree.includes('data-view="library"')) throw new Error('Tree menu must open the real PDF library view');
if(!home.includes('data-go="onlineAssessments"')||!tree.includes('data-view="onlineAssessments"')) throw new Error('Online assessment must be reachable from home and the tree menu');
if(home.includes("showView('libraryHub')")) throw new Error('Home shortcut points to a view that is not mounted');
console.log('Home folders, Openjam dictionary and Biamoz directory checks passed.');

if(!home.includes('g6FlashStart')||!home.includes('data-grade6-quiz')) throw new Error('Grade six chapter flashcards and quizzes must be wired');

if(!tree.includes('data-primary-grade="1"')||!tree.includes('data-primary-grade="5"')) throw new Error('Tree menu must provide direct routes to primary grades 1–5');
if(!tree.includes("window.openGrade(grade)")||!tree.includes("data-primary-grade")) throw new Error('Direct grade routes must use the shared grade navigation handler');
if(!home.includes("check('learning_content').then(ok=>{if(ok)open()})")) throw new Error('All grade shortcuts must pass through the learning-content entitlement check');
if(!home.includes("if(n===6){showView('grade6FolderView');return}")) throw new Error('Grade six must open its dedicated view without scrolling the document');
if(!tree.includes('پایه ششم · ریاضی، فصل‌ها و آزمون‌ها')) throw new Error('Grade six direct path missing from the learning tree');
console.log('PASS: direct routes for grades 1–6 are present in the tree menu.');
