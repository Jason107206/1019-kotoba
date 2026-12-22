// Gameplay invariants retained across the navigation redesign. UI scopes have their own suite.
const assert=require('node:assert/strict'),{app,ev,plain,storage,handlers}=require('./runtime.cjs')({learningSchema:3,practiceFilters:{ch:['2'],group:'all',status:'mastered',kana:'all'},contentRevision:'no-fictional-names-v1',progress:{words:{'1-09':{wins:2}},activities:{'dialogue-choice-meet':{wins:1}},sentences:{},best:19}});
assert.equal(ev('WORDS.length'),338);assert.equal(ev('WORDS.filter(wordGameReady).length'),328);assert.equal(ev('SENTENCES.length'),54);assert.equal(ev('PATTERNS.length'),18);
const migrated=JSON.parse(storage['kotoba-ch12-v1']);assert.equal('progress' in migrated,false);assert.equal('status' in migrated.practiceFilters,false);assert.deepEqual(migrated.practiceFilters.ch,['2']);assert.equal(migrated.language,'en');
for(const lang of ['en','zh-Hant']){
  ev(`state.language='${lang}'`);
  for(const view of ['home()', 'scopeModal()', 'mixedMenu()', 'learningVocabulary("reference")', 'bank()', 'filters(true)']){
    assert.doesNotMatch(ev(view),/overview-progress|status-badge|Skill progress|技能進度|Your progress|溫習進度|Practice progress|練習進度|data-chip-field="status"/,view);
  }
}
ev("state.language='en'");
for(const w of plain(ev('WORDS.filter(wordGameReady)'))){assert.equal(ev(`gradeWord(wordBy('${w.id}'),${JSON.stringify(w.kana)},${JSON.stringify(w.c)}).score`),1);assert.equal(ev(`gradeWord(wordBy('${w.id}'),'',${JSON.stringify(w.c)}).score`),.5);assert.equal(ev(`gradeWord(wordBy('${w.id}'),${JSON.stringify(w.kana)},'').score`),.5);}
assert.equal(ev(`gradeWord(wordBy('1-09'),'がくせい','學生').score`),.5);assert.equal(ev(`gradeWord(wordBy('2-18'),'かき','X').bOk`),false);
for(const s of plain(ev('SENTENCES'))){const ids=s.tokens.map((_,i)=>i);assert.equal(ev(`gradeSentence(sentenceBy('${s.id}'),${JSON.stringify(ids)})`),true);assert.equal(ev(`gradeSentence(sentenceBy('${s.id}'),${JSON.stringify(ids.slice(1))})`),false);assert.equal(ev(`gradeSentence(sentenceBy('${s.id}'),${JSON.stringify([...ids].reverse())})`),false);}
assert.equal(ev(`rebuildCorrect('か\u3099','が')`),true);assert.equal(ev(`rebuildCorrect('しや','しゃ')`),false);assert.equal(ev(`rebuildCorrect('せいんせ','せんせい')`),false);
ev(`vocabStartIndependent('rebuild',[TEXTBOOK_BY_ID.get('2-07')]);state.round.tileBank=['お','ぅ','き']`);
const vocabClick=handlers.click.find(handler=>handler.toString().includes("closest('[data-vocab]')"));
function clickVocab(kind,index){const button={dataset:{vocab:kind,vocabIndex:String(index)},disabled:false};vocabClick({target:{closest:()=>button},preventDefault(){},stopPropagation(){}});}
clickVocab('tile',0);clickVocab('tile',1);clickVocab('tile',2);
assert.deepEqual(plain(ev('state.round.chosen')),[0,1]);
assert.match(app.innerHTML,/data-vocab="submit"\s*>/);
clickVocab('submit');assert.equal(ev('state.round.checked'),true);assert.equal(ev('state.round.result'),false);
for(const mode of ['write','vocabulary-rebuild','kanji-writing','sentences']){ev(`state.view='${mode}';begin('${mode}',[${mode==='sentences'?"'p1-1'":"'1-09'"}]);state.round.result=state.view==='write'?{bOk:false,cOk:false,score:0}:false;completeRound(false);render()`);assert.equal(ev('state.round.checked'),true);assert.equal(ev('state.round.index'),0);assert.equal(ev('gameProgress().completed'),1);ev('run("next")');assert.equal(ev('state.round.index'),1);}
ev(`startWordPractice('kanji-writing',['1-01','1-09','2-18'],'Selection')`);assert.deepEqual(plain(ev('state.round.ids')),['1-09']);ev(`state.round.ink=[{cell:0,points:[[20,30],[40,50]]}];kanjiWritingAction('kanjiReveal');kanjiWritingAction('kanjiCorrect')`);assert.equal(ev('state.round.checked'),true);assert.equal(ev('state.round.correct'),1);
for(let i=0;i<12;i++){ev('startMock()');assert.equal(ev('mock.deadline-mock.started'),15*60*1000);assert.equal(ev('mock.a.length'),10);assert.equal(ev('mock.b.length'),5);assert.equal(ev('mock.a.every(q=>wordBy(q.id).ch<=2&&!q.id.startsWith("csv-"))'),true);assert.equal(ev('new Set(mock.b.map(q=>sentenceBy(q.id).pattern)).size'),5);}
ev(`mock.a.forEach(q=>{q.b=wordBy(q.id).kana;q.c=wordBy(q.id).c});mock.b.forEach(q=>q.chosen=sentenceBy(q.id).tokens.map((_,i)=>i));finishMock()`);assert.equal(ev('mock.score'),20);assert.equal(JSON.parse(storage['kotoba-ch12-v1']).mock,null);
console.log('PASS: immutable inventories, strict spelling and half-point grading, every sentence, duplicate-token counts, manual Next, handwriting self-check, 15-minute timing, balanced original pool, 20-point scoring and removal of historical progress.');
