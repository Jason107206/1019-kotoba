'use strict';
const assert=require('node:assert/strict');
const runtime=require('./runtime.cjs');
const {ev,plain,storage}=runtime();
const read=expr=>plain(ev(expr));

// Independent inventory of the requested printed rows, including the gaps.
const expected=[];
function range(ch,page,first,last,section='単語'){
  for(let number=first;number<=last;number++)expected.push([ch,page,section,number]);
}
range(0,25,8,10,'II');
range(1,28,7,10); range(1,29,1,10,'関連単語');
range(2,38,7,24); range(2,39,25,34);
range(3,48,9,25); range(3,49,26,29); range(3,49,1,6,'関連単語');
range(4,60,8,11); range(4,61,32,34); range(4,61,1,1,'会話'); range(4,61,1,4,'関連単語');
range(5,70,4,21); range(5,71,51,51); range(5,71,5,7,'会話');
range(6,80,12,27); range(6,81,28,39); range(6,81,41,44); range(6,81,1,1,'関連単語');
const rows=read('TEXTBOOK_ROWS');
assert.deepEqual(rows.map(r=>r.slice(0,4)),expected);
assert.equal(rows.at(-1)[4][0][1],'メキシコ');
const forms=rows.flatMap(r=>r[4]);
assert.equal(forms.length,148);
const ids=[...new Set(forms.map(f=>f[0]))];
assert.equal(ids.length,146);
assert.deepEqual(read('vocabRevisionPool().map(w=>w.id)'),ids);
assert.deepEqual(read('TEXTBOOK_GROUPS.map(g=>g.id)'),['study','occupations','countries','books','objects','places','commute','people','food','events','frequency']);
assert.ok(ev('TEXTBOOK_GROUPS.every(g=>g.en&&g.zh)'));
for(const [group,words] of Object.entries({
  study:['名前','宿題'], occupations:['先生','学生'], countries:['日本','ジャカルタ','英語'],
  books:['本','鉛筆'], objects:['かぎ','テレビ','机','階段','靴'],
  places:['教室','銀行','学校'], commute:['車','電車','歩いて'],
  people:['人','家族'], food:['チョコレート','コーヒー','水'],
  events:['会議','誕生日'], frequency:['一人で','いっしょに','いつも','時々']
}))for(const word of words)assert.equal(read(`VOCABULARY_WORDS.find(w=>(w.c==='X'?w.jp:w.c)===${JSON.stringify(word)}).textbookGroup`),group,word);
for(const word of ['行きます','来ます','帰ります']){
  assert.ok(!read('VOCABULARY_WORDS.map(w=>w.c)').includes(word));
  assert.ok(read('WORDS.map(w=>w.c)').includes(word),`${word} remains in reference`);
}

assert.deepEqual(read('TEXTBOOK_CHAPTERS.map(ch=>textbookWordsFor([String(ch)]).length)'),[6,14,29,29,12,22,36]);
assert.deepEqual(read('textbookWordsFor(["0"]).map(w=>w.c)'),['名前','試験','宿題','質問','答え','例']);
assert.deepEqual(read('textbookWordsFor(["4"]).slice(0,5).map(w=>w.c)'),['銀行','郵便局','図書館','美術館','試験']);
assert.deepEqual(read('VOCABULARY_WORDS.filter(w=>w.chapters.length>1).map(w=>[w.c,w.chapters])'),[['試験',[0,4]],['宿題',[0,6]]]);
assert.ok(ev('VOCABULARY_WORDS.every(w=>wordGameReady(w)&&LULU_WORD_PLANS[w.id]&&TEXTBOOK_GROUPS.some(g=>g.id===w.textbookGroup))'));
for(const [id,jp,written] of forms){
  const w=read(`TEXTBOOK_BY_ID.get('${id}')`);
  assert.deepEqual([w.jp,w.c],[jp,written||'X']);
  if(!id.startsWith('intro-'))assert.equal(ev(`wordBy('${id}').jp`),jp);
}

// A single target forces every distractor to come from outside the current filter.
ev('state.learningReturn="vocabulary-content"');
for(const id of ids){
  for(const [fn,count] of [['vocabPrepareMatch',4],['vocabPrepareTranslate',3]]){
    const options=read(`(()=>{const r={ids:['${id}']};${fn}(r,'${id}');return r.choices.map(vocabWordBy)})()`);
    assert.ok(options.every(w=>w&&ids.includes(w.id)));
    assert.ok(options.some(w=>w.id===id));
    for(const key of ['id','en','zh','jp'])assert.equal(new Set(options.map(w=>w[key])).size,count);
  }
}
ev('learningChange("vocabulary","chapter",["0","6"]);save()');
const after=runtime(JSON.parse(storage['kotoba-ch12-v1']));
assert.equal(after.ev('vocabRevisionPool().length'),41);
assert.deepEqual(after.plain(after.ev('learningScope("vocabulary").chapter')),["0","6"]);
assert.equal(after.ev('scopedWords("reference").length'),338);
console.log('PASS: 139 printed rows, 146 distinct Vocab forms, lesson order, matching choices and saved Intro selection.');
