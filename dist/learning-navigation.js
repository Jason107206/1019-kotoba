'use strict';
// Selection metadata references canonical records. No Japanese content is defined here.
const FAMILY_DEFS=[
 ['identity','Identity, affiliation & basic statements','身分、所屬與基本陳述',['p1','p2','p5','p6']],
 ['questions','Questions & answers','問與答',['p3','p4','p7','p10','p11','p12']],
 ['introductions','Introductions','自我介紹',['p8']],
 ['ownership','Objects, descriptions & ownership','物件、描述與所屬',['p9','p13','p14','p15','p16']],
 ['ranges','Time ranges & schedules','時間範圍與時間表',['p17','p18']]
];
const FAMILY_BY_PATTERN=new Map(FAMILY_DEFS.flatMap(([id,,,patterns])=>patterns.map(p=>[p,id])));
const GRAMMAR_TASKS=[['order','Sentence reordering','句子重組','Arrange every token once, including punctuation.','每個詞塊用一次，包括標點。'],['particles','Particles & timetables','助詞與時間表','Fill particle blanks or complete a sentence from a schedule.','填入助詞，或按時間表完成句子。'],['completion','Verbs & phrase completion','動詞與短語完成','Use the context and time cue to complete the supplied sentence.','依上下文與時間提示完成句子。']];
const PICTURE_GROUPS=[['pictures','Picture conversations','圖片對話','Use object positions and each speaker’s perspective.','根據物件位置與說話者視角判斷。'],['situations','Situational expressions','情境表達','Choose an appropriate response for an everyday situation.','選擇適合日常情境的回應。']];
const SCENE_GROUPS={
 standalone:['this-that-2-01','this-that-2-02','this-that-2-03'],modifiers:['this-that-2-04','this-that-2-05','this-that-2-06'],location:['ch3-location-01','ch3-location-02','ch3-location-03'],
 meeting:['meet','intro','likewise','name','neighbour'],attention:['excuse','attention','ch3-excuse'],offering:['offer','ch3-welcome'],thanks:['thanks','thanks-full','ch3-thanks'],reactions:['understand','incorrect','surprise','realise'],
 people:['wh-words-1-17a','wh-words-1-19a'],objects:['wh-words-2-36','wh-what-kind','wh-whose'],places:['ch3-where','ch3-country','ch3-company','ch3-university','ch3-origin'],time:['ch4-time-question','ch4-weekday-question'],numbers:['ch3-floor-question','ch3-price-question','ch4-phone-question']
};
const SCENE_META=new Map();
for(const [topic,ids] of Object.entries(SCENE_GROUPS))for(const id of ids)SCENE_META.set(id,{home:['standalone','modifiers','location'].includes(topic)?'pictures':['people','objects','places','time','numbers'].includes(topic)?'grammar':'situations',topic});
if(DIALOGUE_ENTRIES.some(q=>!SCENE_META.has(q.id)))throw Error('Unclassified active scene');
const SCENE_TOPICS={standalone:['Standalone object words','獨立物件指示詞'],modifiers:['Words before nouns','名詞前的指示詞'],location:['Location expressions','位置表達'],multiple:['Conversations with multiple blanks','多空格對話'],meeting:['Meeting people & introductions','認識他人與自我介紹'],attention:['Getting attention & making requests','引起注意與請求'],offering:['Offering & customer service','提供物品與顧客服務'],thanks:['Thanks & responses','感謝與回應'],reactions:['Replies & reactions','回答與反應'],people:['People & age','人物與年齡'],objects:['Objects & ownership','物件與所屬'],places:['Places & affiliation','場所與所屬'],time:['Time & weekdays','時間與星期'],numbers:['Numbers & prices','數字與價格']};
const nL=(en,zh)=>state.language==='zh-Hant'?zh:en;
function normalizeTextbookGroups(value,available=TEXTBOOK_GROUPS.map(g=>g.id)){
 const input=Array.isArray(value)?value:[value??'all'];
 if(input.includes('all'))return ['all'];
 const chosen=new Set(input.filter(id=>available.includes(id)));
 const groups=available.filter(id=>chosen.has(id));
 return groups.length?groups:['all'];
}
function toggleTextbookGroup(value,id,available){
 const current=normalizeTextbookGroups(value,available);
 if(id==='all')return ['all'];
 if(!available.includes(id))return current;
 return normalizeTextbookGroups(current.includes('all')?[id]:current.includes(id)?current.filter(g=>g!==id):[...current,id],available);
}
function learningScope(key){
 state.learningScopes||={};
 if(!state.learningScopes[key])state.learningScopes[key]={chapter:'all',group:'all',topic:'all',page:0,search:''};
 const s=state.learningScopes[key];s.chapter=normalizeChapters(s.chapter,key==='vocabulary'?TEXTBOOK_CHAPTERS:CHAPTERS);if(key==='vocabulary')s.group=normalizeTextbookGroups(s.group);else {if(['source-vocabulary','source-expressions'].includes(s.group))s.notice=true;s.group=migrateCategory(s.group||'all');}s.topic||='all';
 // Clear saved search and topic filters because vocabulary no longer shows those controls.
 if(key==='vocabulary'){
  s.search='';
  s.topic='all';
 }
 return s;
}
function matchesChapter(item,ch){return matchesChapters(item,ch);}
function scopedWords(key='vocabulary',ready=false){const s=learningScope(key);if(key==='vocabulary')return textbookWordsFor(s.chapter).filter(w=>(!ready||wordGameReady(w))&&(s.group.includes('all')||s.group.includes(w.textbookGroup)));return WORDS.filter(w=>(!ready||wordGameReady(w))&&(key!=='handwriting'||hasKanji(w))&&matchesChapter(w,s.chapter)&&(s.group==='all'||WORD_CLASSIFICATION.get(w.id).group===s.group)&&(s.topic==='all'||WORD_CLASSIFICATION.get(w.id).subgroup===s.topic)&&lexicalMatchesSearch(w,s));}
function sceneList(home,scope){return DIALOGUE_ENTRIES.filter(q=>SCENE_META.get(q.id).home===home&&matchesChapter(q,scope.chapter)&&(scope.topic==='all'||SCENE_META.get(q.id).topic===scope.topic));}
function exerciseChapters(q){return [...new Set(q.sourceRefs.flatMap(ref=>{const record=(ref.dataset==='sentences'?SENTENCES:ref.dataset==='dialogues'?dialogueSources:ref.dataset==='numbers'?NUMBER_QUESTIONS:WORDS).find(r=>r.id===ref.id);return record?.chapters||[record?.ch];}).filter(Boolean))];}
function exerciseFamily(q){const ref=q.sourceRefs.find(r=>r.dataset==='sentences');return ref?FAMILY_BY_PATTERN.get(sentenceBy(ref.id)?.pattern):null;}
function grammarExercises(scope=learningScope('grammar')){
 const items=EXAM_BANK.filter(q=>scope.group==='order'?q.kind==='order':scope.group==='particles'?q.schedule||q.skill==='particles':scope.group==='all'?(q.kind==='order'||q.schedule||q.skill==='particles'||q.id.startsWith('verb-')||q.id.startsWith('completion-')):scope.group==='completion'?!q.schedule&&(q.id.startsWith('verb-')||q.id.startsWith('completion-')):false);
 return items.filter(q=>matchesChapter({chapters:exerciseChapters(q)},scope.chapter)&&(scope.topic==='all'||scope.topic==='timetables'?scope.topic!=='timetables'||!!q.schedule:exerciseFamily(q)===scope.topic));
}
function grammarScenes(scope=learningScope('grammar')){return sceneList('grammar',scope);}
function pictureExercises(scope=learningScope('pictures')){return EXAM_BANK.filter(q=>(q.picture||q.pictures)&&matchesChapter({chapters:exerciseChapters(q)},scope.chapter));}
function pictureScenes(scope=learningScope('pictures')){return DIALOGUE_ENTRIES.filter(q=>['pictures','situations'].includes(SCENE_META.get(q.id).home)&&(scope.group==='all'||SCENE_META.get(q.id).home===scope.group)&&matchesChapter(q,scope.chapter)&&(scope.topic==='all'||SCENE_META.get(q.id).topic===scope.topic));}
function scopeOptions(key){const s=learningScope(key),all=[['all',nL('All groups','全部組別')]];let groups,topics=[];
 if(key==='vocabulary'){
  const words=textbookWordsFor(s.chapter).filter(wordGameReady);
  const counts=new Map([['all',words.length]]);
  for(const {textbookGroup:id} of words)counts.set(id,(counts.get(id)||0)+1);
  return {counts,groups:all.concat(TEXTBOOK_GROUPS.filter(g=>counts.has(g.id)).map(g=>[g.id,nL(g.en,g.zh)])),topics:[['all',nL('All topics','全部主題')]]};
 }
 if(['reference','handwriting'].includes(key)){
  groups=LEARNING_TAXONOMY.filter(g=>WORDS.some(w=>g.ids.includes(w.id)&&matchesChapter(w,s.chapter)&&(key==='reference'||wordGameReady(w))&&(key!=='handwriting'||hasKanji(w))&&lexicalMatchesSearch(w,s))).map(g=>[g.id,nL(g.label,g.zh)]);
  topics=(LEARNING_TAXONOMY.find(g=>g.id===s.group)?.subgroups||[]).filter(t=>WORDS.some(w=>t.ids.includes(w.id)&&matchesChapter(w,s.chapter)&&(key==='reference'||wordGameReady(w))&&(key!=='handwriting'||hasKanji(w))&&lexicalMatchesSearch(w,s))).map(t=>[t.id,nL(t.label,t.zh)]);
 }else if(key==='grammar'){
  groups=GRAMMAR_TASKS.filter(([id])=>id==='questions'?grammarScenes({...s,group:id,topic:'all'}).length:grammarExercises({...s,group:id,topic:'all'}).length).map(([id,en,zh])=>[id,nL(en,zh)]);
  if(s.group==='questions')topics=Object.keys(SCENE_TOPICS).filter(id=>grammarScenes({...s,topic:id}).length).map(id=>[id,nL(...SCENE_TOPICS[id])]);
  else if(s.group!=='all'){topics=FAMILY_DEFS.filter(([id])=>grammarExercises({...s,topic:id}).length).map(([id,en,zh])=>[id,nL(en,zh)]);if(s.group==='particles'&&grammarExercises({...s,topic:'timetables'}).length)topics.push(['timetables',nL('Timetable entries','時間表項目')]);}
 }else{
  groups=PICTURE_GROUPS.filter(([id])=>pictureScenes({...s,group:id,topic:'all'}).length).map(([id,en,zh])=>[id,nL(en,zh)]);
  topics=Object.keys(SCENE_TOPICS).filter(id=>pictureScenes({...s,topic:id}).length).map(id=>[id,nL(...SCENE_TOPICS[id])]);
  if(s.group!=='situations'&&pictureExercises(s).length)topics.push(['multiple',nL(...SCENE_TOPICS.multiple)]);
 }
 return {groups:all.concat(groups),topics:[['all',nL('All topics','全部主題')],...topics]};
}
const learningChapterCache=new Map();
function lexicalMatchesSearch(w,scope){return !scope.search||[w.en,w.zh,w.jp,w.c,w.kana].some(t=>String(t||'').toLowerCase().includes(scope.search.toLowerCase()));}
function learningChapters(key){
 if(key==='vocabulary')return TEXTBOOK_CHAPTERS;
 if(learningChapterCache.has(key))return learningChapterCache.get(key);
 const all={chapter:['all'],group:'all',topic:'all'};
 const chapters=key==='grammar'?[...grammarExercises(all).flatMap(exerciseChapters),...grammarScenes(all).flatMap(q=>q.chapters)]:key==='pictures'?[...pictureScenes(all).flatMap(q=>q.chapters),...pictureExercises(all).flatMap(exerciseChapters)]:WORDS.filter(w=>(key==='reference'||wordGameReady(w))&&(key!=='handwriting'||hasKanji(w))).flatMap(w=>w.chapters||[w.ch]);
 const available=CHAPTERS.filter(ch=>chapters.includes(ch));learningChapterCache.set(key,available);return available;
}
function normalizeLearningScope(key){const s=learningScope(key);s.chapter=normalizeChapters(s.chapter,learningChapters(key));let o=scopeOptions(key);if(key==='vocabulary')s.group=normalizeTextbookGroups(s.group,o.groups.slice(1).map(([id])=>id));else if(!o.groups.some(([id])=>id===s.group)){s.group='all';s.topic='all';o=scopeOptions(key);}if(!o.topics.some(([id])=>id===s.topic))s.topic='all';return s;}
function selectionControls(key){const s=normalizeLearningScope(key),options=scopeOptions(key);return `<div class="learning-filters" data-scope="${key}">${filterChips('learning',key,'chapter',nL('Chapters','課次'),chapterChipOptions(learningChapters(key)),s.chapter,true)}${selectControl(key,'group',key==='grammar'?nL('Task','作答任務'):nL('Content group','內容組別'),options.groups,s.group)}${options.topics.length>1?selectControl(key,'topic',nL('Subgroup / topic','小組／主題'),options.topics,s.topic):''}</div>`;}
function selectControl(key,field,label,options,value){return filterChips('learning',key,field,label,options,value);}
function selectionSummary(key,count,unit=nL('playable words','可練習詞條')){const s=learningScope(key),o=scopeOptions(key),labels=[chaptersLabel(s.chapter),o.groups.find(([id])=>id===s.group)?.[1]||nL('All groups','全部組別')];if(s.topic!=='all')labels.push(o.topics.find(([id])=>id===s.topic)?.[1]);if(s.search)labels.push(nL('Search','搜尋')+': '+s.search);return `<p class="selection-summary" role="status"><span>${labels.filter(Boolean).map(esc).join(' · ')}</span><strong>${count} ${unit}</strong></p>`;}

function lessonButton(label,data,disabled=false,tone='primary'){return `<button class="button ${tone}" ${data} ${disabled?'disabled':''}>${label}</button>`;}
function learningTitle(en,zh,desc,cn){if(['Vocabulary','Grammar & Sentences','Pictures & Dialogue','Numbers'].includes(en))return '';const section=({Vocabulary:"vocabulary", "Word reference":"reference", "Kanji Writing":"handwriting", "Grammar & Sentences":"grammar", "Numbers":"number-menu", "Pictures & Dialogue":"pictures", "Mixed practice":"mixed"})[en];return `<div class="lulu-intro">${section?luluSectionArt(section):''}<div><h1>${nL(en,zh)}</h1><p>${nL(desc,cn)}</p></div></div>`;}
function safeLearningNote(text){return /PDF|\bp\.?\s*\d|pages?|printed|CSV|source|paper|syllabus|課本.*頁|試卷|試題|匯入/iu.test(text||'')?'':text||'';}

function vocabularyWordStack(w){
  const meaning=esc(nL(w.en,w.zh));
  if(hasKanji(w)&&w.c&&w.kana&&w.c!==w.kana)return `<div class="kanji-stack"><p class="kanji-reading jp" lang="ja">${esc(w.kana)}</p><h2 class="kanji-form jp" lang="ja">${esc(w.c)}</h2><p class="lexical-meaning">${meaning}</p></div>`;
  const heading=w.jp||w.kana||'';
  const reading=w.kana&&heading!==w.kana?`<p class="jp lexical-reading" lang="ja">${esc(w.kana)}</p>`:'';
  return `<h2 class="jp" lang="ja">${esc(heading)}</h2>${reading}<p class="lexical-meaning">${meaning}</p>`;
}
function lexicalCard(w){
 const ready=wordGameReady(w),related=DIALOGUE_ENTRIES.filter(q=>dialogueForms(q).some(f=>f.word===w.id)),wide=['spatial','conversation'].includes(LULU_WORD_PLANS[w.id].strategy)||LULU_WORD_PLANS[w.id].strategy==='context'&&!['country','named-place','counter','clock','meal','platform','small','film','souvenir'].includes(LULU_WORD_PLANS[w.id].context);
 return `<article class="paper guide-card lexical-card${wide?' lexical-card-wide':''}" data-lexical-id="${w.id}"><div class="lexical-card-visual">${vocabularyVisual(w,true)}</div><div class="lexical-card-copy">${vocabularyWordStack(w)}<p class="small muted">${esc(sourceTag(w))}${WORD_CLASSIFICATION.get(w.id).tags.includes('counter')?' · '+nL('Counter','量詞'):''}</p>${!ready?`<p class="availability-note">${nL('Available in the reference. Reading needs checking before practice.','可在詞語參考查閱；讀音確認後才能練習。')}</p>`:''}${learningWordNote(w)?`<p class="small">${esc(learningWordNote(w))}</p>`:''}${related.map(q=>`<button class="scope-link" data-related-scene="${q.id}">${nL('Related practice','相關練習')}: ${esc(nL(q.scene,q.sceneZh||translateText(q.scene)))}</button>`).join('')}</div></article>`;
}

function listPage(items,scope,renderItem,size=12){if(!items.length)return `<div class="lulu-empty" role="status">${luluSectionArt('empty')}<p>${nL('No items match this selection. Choose another group or clear the search.','沒有符合此範圍的項目，請選其他組別或清除搜尋。')}</p></div>`;const last=Math.max(0,Math.ceil(items.length/size)-1),s=learningScope(scope);s.page=Math.max(0,Math.min(last,s.page||0));return `<p class="small">${nL('Showing','顯示')} ${items.length?s.page*size+1:0}–${Math.min((s.page+1)*size,items.length)} / ${items.length}</p><div class="learning-list">${items.slice(s.page*size,(s.page+1)*size).map(renderItem).join('')}</div><div class="card-actions"><button class="button ghost" data-learning-page="${scope}" data-page="${s.page-1}" ${s.page?'':'disabled'}>${nL('Previous page','上一頁')}</button><span>${s.page+1}/${last+1}</span><button class="button ghost" data-learning-page="${scope}" data-page="${s.page+1}" ${s.page<last?'':'disabled'}>${nL('Next page','下一頁')}</button></div>`;}
// Standalone vocabulary shares Quiz 2's compact cards, but keeps its own saved scope.
function standaloneVocabulary(){
 const s=normalizeLearningScope('vocabulary');
 const words=scopedWords('vocabulary',true);
 const {groups:categories,counts}=scopeOptions('vocabulary');
 const firstCategory=categories.find(([id])=>s.group.includes(id))?.[0];
 const chips=categories.map(([id,label])=>`<button type="button" class="filter-chip quiz2-category" id="chip-learning-vocabulary-group-${esc(id)}" data-filter-chip="learning" data-chip-scope="vocabulary" data-chip-field="group" data-chip-value="${esc(id)}" aria-pressed="${s.group.includes(id)}" tabindex="${id===firstCategory?0:-1}">${s.group.includes(id)?quiz2CheckIcon():''}${esc(label)} (${counts.get(id)})</button>`).join('');
 const off=!words.length,kanji=words.some(w=>vocabEligibleKanji(w).length);
 const button=(method,en,zh,tone='')=>`<button type="button" class="button${tone?' '+tone:''}" data-learning-start="${method}" data-scope="vocabulary" ${off?'disabled':''}>${nL(en,zh)}</button>`;
 const cards=words.map(w=>quiz2Card([w],w=>{
  const kana=w.jp||w.kana||'',form=String(w.c||'').trim();
  const distinct=form&&form!==kana&&!/^(?:X|×|[-—–?？]+)$/iu.test(form);
  const note=learningWordNote(w);
  return `<div class="quiz2-form"><p class="quiz2-head"><span class="quiz2-kana jp" lang="ja">${esc(kana)}</span>${distinct?`<span class="quiz2-sep" aria-hidden="true"> • </span><span class="quiz2-kanji jp" lang="ja">${esc(form)}</span>`:''}</p><p class="quiz2-meaning">${esc(nL(w.en,w.zh))}</p>${note?`<p class="small quiz2-note">${esc(note)}</p>`:''}</div>`;
 })).join('');
 const categoryName=s.group.includes('all')?categories[0][1]:categories.filter(([id])=>s.group.includes(id)).map(([,label])=>label).join(' · ');
 const previewTitle=`<h2 class="quiz2-preview-title">
  ${esc(categoryName)}
  <span class="quiz2-count" role="status">
   <span class="sr-only">${esc(chaptersLabel(s.chapter,TEXTBOOK_CHAPTERS))} · </span>${words.length} <span class="sr-only">${nL('playable words','可練習詞條')}</span>
  </span>
 </h2>`;
 return `<section class="study-wrap quiz2-home standalone-vocabulary">
  <h1 class="sr-only">${nL('Vocabulary','詞彙')}</h1>
  ${filterChips('learning','vocabulary','chapter',nL('Chapters','課次'),chapterChipOptions(learningChapters('vocabulary')),s.chapter,true)}
  <fieldset class="filter-chip-group quiz2-categories">
   <legend>${nL('Categories','組別')}</legend>
   <div class="filter-chip-options" role="group" aria-label="${nL('Categories','組別')}">${chips}</div>
  </fieldset>
  <div class="card-actions quiz2-start quiz2-mode-menu" role="group" aria-label="${nL('Practice method','練習方式')}">
   ${button('matching','Matching','配對','primary')}
   ${kanji?button('kanji-choice','Choose the correct kanji','選擇正確漢字'):''}
   ${button('rebuild','Rebuild','重組')}
  </div>
  ${previewTitle}
  ${words.length?`<div class="quiz2-preview">${cards}</div>`:`<div class="lulu-empty" role="status">${luluSectionArt('empty')}<p>${nL('No words match this selection. Choose another chapter or category.','沒有符合此範圍的詞語，請選其他課次或組別。')}</p></div>`}
 </section>`;
}
function learningVocabulary(key='vocabulary'){
 if(key==='vocabulary')return standaloneVocabulary();
 const s=normalizeLearningScope(key),reference=key==='reference',handwriting=key==='handwriting',records=scopedWords(key,!reference),playable=records.filter(wordGameReady),group=LEARNING_TAXONOMY.find(g=>g.id===s.group);
 return `<section class="study-wrap">${learningTitle(reference?'Word reference':handwriting?'Kanji Writing':'Vocabulary',reference?'詞語參考':handwriting?'漢字書寫':'詞彙',reference?'Browse the complete word inventory, including entries not yet available for practice.':'Learn words, meanings, readings and written forms.',reference?'查閱全部詞條，包括尚未開放練習的項目。':'學習詞彙、意思、讀音與書寫形式。')}${selectionControls(key)}<label class="field-label search-field">${nL('Search words','搜尋詞語')}<input class="input" type="search" data-learning-search="${key}" value="${esc(s.search)}"></label>${s.notice?`<p role="status">${nL('Word groups have been reorganised. All groups is selected; choose a group to focus your practice.','詞語組別已重新整理。目前選擇全部組別，請選組別以專注練習。')}</p>`:''}${group?`<p class="scope-description">${esc(nL(group.description,group.descriptionZh))}</p>`:''}<div class="selection-panel" role="group" aria-label="${nL('Selected practice','所選練習')}">${selectionSummary(key,reference?records.length:playable.length,reference?nL('reference entries','參考詞條'):nL('playable words','可練習詞條'))}${reference&&records.length!==playable.length?`<p class="small muted">${playable.length} ${nL('ready for practice','個詞條可供練習')}</p>`:''}<div class="card-actions practice-actions" role="group" aria-label="${nL('Practice method','練習方式')}">${handwriting?lessonButton(nL('Draw & self-check','手寫與自評'),'data-learning-start="handwriting"',!playable.length):reference?lessonButton(nL('Recall','回想'),`data-learning-start="recall" data-scope="${key}"`,!playable.length)+lessonButton(nL('Rebuild','重組'),`data-learning-start="rebuild" data-scope="${key}"`,!playable.length):lessonButton(nL('Adaptive revision','自適應溫習'),`data-learning-start="adaptive" data-scope="${key}"`,!playable.length)+lessonButton(nL('Matching','配對'),`data-learning-start="matching" data-scope="${key}"`,!playable.length,'ghost')+(playable.some(w=>vocabEligibleKanji(w).length)?lessonButton(nL('Choose the correct kanji','選擇正確漢字'),`data-learning-start="kanji-choice" data-scope="${key}"`,false,'ghost'):'')+lessonButton(nL('Rebuild','重組'),`data-learning-start="rebuild" data-scope="${key}"`,!playable.length,'ghost')+lessonButton(nL('Recall','回想'),`data-learning-start="recall" data-scope="${key}"`,!playable.length,'ghost')}</div></div>${!handwriting?`<div class="related-practice"><button class="scope-link" data-view="handwriting-menu">${nL('Kanji Writing','漢字書寫')}</button><button class="scope-link" data-view="number-menu">${nL('Numbers','數字')}</button></div>`:''}${listPage(records,key,lexicalCard)}</section>`;
}

function sceneCount(items){return `${items.length} ${nL('scenes','情境')} · ${items.reduce((n,q)=>n+dialogueForms(q).length,0)} ${nL('forms','形式')}`;}
function sceneGuide(q){return `<div data-learning-scene="${q.id}">${conversationCard(q)}</div>`;}
function grammarPatternCards(scope=learningScope('grammar')){const ids=new Set(grammarExercises(scope).flatMap(q=>q.sourceRefs.filter(r=>r.dataset==='sentences').map(r=>sentenceBy(r.id).pattern)));return FAMILY_DEFS.map(([id,en,zh,patterns])=>{const list=PATTERNS.filter(p=>patterns.includes(p.id)&&ids.has(p.id));return list.length?`<section><h2>${nL(en,zh)}</h2>${list.map(p=>`<article class="paper" data-pattern-example="${p.id}" tabindex="-1">${luluSectionArt('grammar','lulu-small')}<h3>${esc(translateText(p.title))}</h3><p class="jp" lang="ja">${esc(p.formula)}</p><p>${esc(translateText(p.tip))}</p><p class="jp" lang="ja">${esc(SENTENCES.find(s=>s.pattern===p.id&&matchesChapter(s,scope.chapter))?.tokens.join('')||'')}</p><p>${SENTENCES.filter(s=>s.pattern===p.id&&matchesChapter(s,scope.chapter)).length} ${nL('sentences','句子')}</p><button class="scope-link" data-learning-pattern="${p.id}">${nL('Practise this pattern','練習此句型')}</button></article>`).join('')}</section>`:'';}).join('');}
function grammarMenu(){
 const s=normalizeLearningScope('grammar'),questions=s.group==='questions',scenes=questions?grammarScenes(s):[],exercises=grammarExercises(s),count=s.group==='all'?exercises.length:questions?scenes.length:exercises.length;
 const tasks=GRAMMAR_TASKS.filter(([id])=>scopeOptions('grammar').groups.some(([key])=>key===id));
 const methods=s.group==='all'?`<p class="small muted">${nL('Choose a task to see its practice methods.','選擇作答任務，即可查看可用的練習方式。')}</p>`:`<div class="card-actions practice-actions" role="group" aria-label="${nL('Practice method','練習方式')}">${lessonButton(nL('Example','範例'),'data-learning-start="grammar-example"',!count)}${questions?lessonButton(nL('Guided practice · Matching','引導練習 · 配對'),'data-learning-start="grammar-matching"',!count)+lessonButton(nL('Guided practice · Rebuild','引導練習 · 重組'),'data-learning-start="grammar-rebuild"',!count):lessonButton(nL('Guided practice','引導練習'),'data-learning-start="grammar-guided"',!count)}${lessonButton(nL('Independent practice','獨立練習')+(questions?' · '+independentSceneExercises(scenes).length+' '+nL('questions','題'):''),'data-learning-start="grammar-independent"',!count)}${questions&&independentSceneExercises(scenes,true).length?lessonButton(nL('Independent practice · whole question','獨立練習 · 完整問題'),'data-learning-start="grammar-independent-whole"'):''}</div>`;
 const content=s.group==='all'?`<div class="learning-list">${tasks.map(([id,en,zh,desc,cn])=>{const sub={...s,group:id,topic:'all'},n=id==='questions'?grammarScenes(sub).length:grammarExercises(sub).length;return `<article class="paper">${luluTaskArt(id)}<h2>${nL(en,zh)}</h2><p>${nL(desc,cn)}</p><p>${n} ${id==='questions'?nL('scenes','情境'):nL('questions','題')}</p>${lessonButton(nL('Choose this task','選擇此任務'),`data-learning-group="${id}" data-scope="grammar"`,!n)}</article>`;}).join('')}</div>`:questions?`<h2 id="learning-examples" tabindex="-1">${nL('Examples','範例')}</h2><p>${sceneCount(scenes)}</p>${listPage(scenes,'grammar',sceneGuide,4)}`:grammarPatternCards(s);
 return `<section class="study-wrap">${learningTitle('Grammar & Sentences','文法與句子','Learn sentence patterns and practise completing or constructing sentences.','學習句型，練習完成或組成句子。')}${selectionControls('grammar')}<div class="selection-panel" role="group" aria-label="${nL('Selected practice','所選練習')}">${selectionSummary('grammar',count,s.group==='all'?nL('learning items','學習項目'):questions?nL('scenes','情境'):nL('questions','題'))}${methods}</div>${content}<div class="related-practice"><button class="scope-link" data-view="mixed">${nL('Mixed practice','綜合練習')}</button><button class="scope-link" data-view="number-menu">${nL('Number readings','數字讀音')}</button></div></section>`;
}
function picturesMenu(){
 const s=normalizeLearningScope('pictures'),scenes=pictureScenes(s),multi=s.topic==='multiple'?pictureExercises(s):[],count=multi.length||scenes.length,all=s.group==='all'&&s.topic==='all';
 const independent=multi.length||independentSceneExercises(scenes).length;
 const methods=all?lessonButton(nL('Matching','配對'),'data-learning-start="picture-matching"',!count)+lessonButton(nL('Rebuild','重組'),'data-learning-start="picture-rebuild"',!count)+lessonButton(nL('Independent practice','獨立練習')+' · '+independent+' '+nL('questions','題'),'data-learning-start="picture-independent"',!independent):lessonButton(nL('Example','範例'),'data-learning-start="picture-example"',!count)+(multi.length?lessonButton(nL('Guided practice','引導練習'),'data-learning-start="picture-guided"'):lessonButton(nL('Matching','配對'),'data-learning-start="picture-matching"',!count)+lessonButton(nL('Rebuild','重組'),'data-learning-start="picture-rebuild"',!count))+lessonButton(nL('Independent practice','獨立練習')+' · '+independent+' '+nL('questions','題'),'data-learning-start="picture-independent"',!independent)+(independentSceneExercises(scenes,true).length?lessonButton(nL('Independent practice · whole response','獨立練習 · 完整回應'),'data-learning-start="picture-independent-whole"'):'');
 const groups=all?`<div class="learning-list">${PICTURE_GROUPS.filter(([id])=>scopeOptions('pictures').groups.some(([key])=>key===id)).map(([id,en,zh,desc,cn])=>`<article class="paper">${luluTaskArt(id)}<h2>${nL(en,zh)}</h2><p>${nL(desc,cn)}</p><p>${sceneCount(pictureScenes({...s,group:id,topic:'all'}))}</p>${lessonButton(nL('Choose this group','選擇此組別'),`data-learning-group="${id}" data-scope="pictures"`,!pictureScenes({...s,group:id,topic:'all'}).length)}</article>`).join('')}</div>`:'';
 return `<section class="study-wrap">${learningTitle('Pictures & Dialogue','圖片與對話','Interpret pictures and use expressions in conversations and everyday situations.','理解圖片，在對話與日常情境中運用表達。')}${selectionControls('pictures')}<div class="selection-panel" role="group" aria-label="${nL('Selected practice','所選練習')}">${selectionSummary('pictures',count,multi.length?nL('questions','題'):nL('scenes','情境'))}<div class="card-actions practice-actions" role="group" aria-label="${nL('Practice method','練習方式')}">${methods}</div></div>${groups}${scenes.length?`<h2 id="learning-examples" tabindex="-1">${nL('Examples','範例')}</h2><p>${sceneCount(scenes)}</p>${listPage(scenes,'pictures',sceneGuide,4)}`:''}<button class="scope-link" data-view="questions">${nL('Related practice: Question words','相關練習：疑問詞')}</button></section>`;
}

function questionWords(){return WORDS.filter(w=>WORD_CLASSIFICATION.get(w.id)?.subgroup==='question'&&wordGameReady(w));}
function questionChapters(){return CHAPTERS.filter(ch=>questionWords().some(w=>matchesChapters(w,[ch]))||DIALOGUE_ENTRIES.some(q=>SCENE_META.get(q.id).home==='grammar'&&matchesChapters(q,[ch])));}
function questionScenes(scope){const chapter=scope?.chapter||['all'];return DIALOGUE_ENTRIES.filter(q=>SCENE_META.get(q.id).home==='grammar'&&matchesChapter(q,chapter));}
function questionFace(w){const kana=w.kana||w.jp,kanji=hasKanji(w)&&w.c!==kana?w.c:'';return hasKanji(w)&&w.c&&w.kana&&w.c!==w.kana?vocabularyWordStack(w):`<div class="question-face"><p class="question-kana jp" lang="ja">${esc(kana)}</p></div>`;}
function questionPairs(words){const used=new Set(),pairs=[];for(const w of words){if(used.has(w.id))continue;const stem=w.id.replace(/[ab]$/,'');const sibling=stem!==w.id&&words.find(x=>x.id!==w.id&&x.id.replace(/[ab]$/,'')===stem);if(sibling){used.add(w.id);used.add(sibling.id);pairs.push([w,sibling].sort((a,b)=>a.id.localeCompare(b.id)));}else pairs.push([w]);}return pairs;}
function questionSceneKeys(q){return {words:new Set([q.word,...dialogueForms(q).map(f=>f.word)].filter(Boolean)),kanas:new Set([q.kana,...dialogueForms(q).map(f=>f.kana)].filter(Boolean))};}
function questionSceneMatches(q,word){const keys=questionSceneKeys(q);return keys.words.has(word.id)||keys.kanas.has(word.kana)||keys.kanas.has(`${word.kana}の`);}
function questionsMenu(){
 const s=learningScope('questions');s.chapter=normalizeChapters(s.chapter,questionChapters());
 const words=questionWords().filter(w=>matchesChapter(w,s.chapter));
 const scenes=questionScenes(s),seen=new Set();
 const cards=questionPairs(words).map(pair=>{
  const examples=scenes.filter(q=>!seen.has(q.id)&&pair.some(w=>questionSceneMatches(q,w)));
  examples.forEach(q=>seen.add(q.id));
  return `<article class="paper question-card${pair.length>1?' question-card-pair':''}" data-question-word="${pair.map(w=>w.id).join(' ')}"><div class="question-faces">${pair.map(w=>`<div class="question-form">${questionFace(w)}${hasKanji(w)&&w.c&&w.kana&&w.c!==w.kana?'':`<p class="lexical-meaning">${esc(nL(w.en,w.zh))}</p>`}</div>`).join('')}</div>${examples.map(sceneGuide).join('')}</article>`;
 }).join('');
 const count=words.length;
 return `<section class="study-wrap"><div class="learning-filters">${filterChips('questions','questions','chapter',nL('Chapters','課次'),chapterChipOptions(questionChapters()),s.chapter,true)}</div><div class="selection-panel" role="group" aria-label="${nL('Selected practice','所選練習')}"><p class="selection-summary" role="status"><span>${esc(chaptersLabel(s.chapter))}</span><strong>${count} ${nL('question words','疑問詞')}</strong></p><div class="card-actions practice-actions" role="group" aria-label="${nL('Practice method','練習方式')}">${lessonButton(nL('Matching','配對'),'data-learning-start="question-matching"',!scenes.length)}${lessonButton(nL('Rebuild','重組'),'data-learning-start="question-rebuild"',!scenes.length)}</div></div><div class="learning-list question-list">${cards||`<p class="muted">${nL('No question words in this selection.','此範圍沒有疑問詞。')}</p>`}</div></section>`;
}
function mixedMenu(){return `<section class="study-wrap paper">${learningTitle('Mixed practice','綜合練習','Combine sentence skills, question words, number readings and kanji recall.','綜合句子技能、疑問詞、數字讀音與漢字回想。')}<p>20 ${nL('points','分')} · ${nL('Independent practice','獨立練習')}</p>${lessonButton(nL('Start mixed practice','開始綜合練習'),'data-learning-start="mixed"')}<p>${nL('For focused practice, choose a task in Grammar & Sentences or a word group in Vocabulary.','如要專注練習，請在文法與句子選擇任務，或在詞彙選擇組別。')}</p></section>`;}
function launchExistingExercises(items,stage,home){if(!items.length)return;examRound={skill:home==='grammar'?'wordOrder':home==='pictures'?'demonstratives':'exam',stage,items:shuffle(items),index:0,answers:[],checked:false,results:[],earned:0,total:items.reduce((n,q)=>n+q.marks.reduce((a,b)=>a+b,0),0),assisted:stage!=='write',ink:[],chosen:[],learningTitle:home==='grammar'?GRAMMAR_TASKS.find(t=>t[0]===learningScope('grammar').group)?.slice(1,3):home==='number-menu'?["Numbers","數字"]:['bank','vocabulary-content'].includes(home)?["Vocabulary","詞彙"]:["Pictures & Dialogue","圖片與對話"]};state.learningReturn=home;state.view='exam-practice';render();}
function independentSceneExercises(scenes,whole=false){const forms=new Set(scenes.flatMap(dialogueForms).map(q=>q.id));return EXAM_BANK.filter(q=>(q.id.startsWith('recall-')&&q.whole===whole||!whole&&q.picture)&&q.sourceRefs.some(ref=>ref.dataset==='dialogues'&&forms.has(ref.id)));}
function learningStart(method){
 if(method==='kanji-recall'){const key=state.learningLaunchScope||'vocabulary',ids=new Set(scopedWords(key,true).filter(hasKanji).map(w=>w.id));launchExistingExercises(EXAM_BANK.filter(q=>q.skill==='kanji'&&q.sourceRefs.some(r=>r.dataset==='words'&&ids.has(r.id))),'write',key==='reference'?'bank':'vocabulary-content');return;}
 if(['recall','rebuild'].includes(method)&&state.learningLaunchScope==='vocabulary'){const words=scopedWords('vocabulary',true);if(words.length)vocabStartIndependent(method,words,'vocabulary-content');return;} if(method==='adaptive'){const words=vocabRevisionPool();if(words.length)vocabStartAdaptive(words);return;} if(method==='matching'){vocabStartIndependent('match',vocabRevisionPool());return;} if(method==='kanji-choice'){const words=vocabRevisionPool().filter(w=>vocabEligibleKanji(w).length);if(words.length)vocabStartIndependent('kanji',words);return;} if(['recall','rebuild','handwriting'].includes(method)){const key=state.learningLaunchScope||'vocabulary',mode=method==='recall'?'write':method==='rebuild'?'vocabulary-rebuild':'kanji-writing',words=scopedWords(method==='handwriting'?'handwriting':key,true).filter(w=>method!=='handwriting'||hasKanji(w));state.learningReturn=method==='handwriting'?'handwriting-menu':key==='reference'?'bank':'vocabulary-content';startWordPractice(mode,words.map(w=>w.id),nL('Selected vocabulary','所選詞彙'));return;}
 if(method==='question-matching'||method==='question-rebuild'){const scenes=questionScenes(learningScope('questions'));const ids=scenes.map(q=>q.id);if(!ids.length)return;state.learningReturn='questions';startActivity(method==='question-matching'?'dialogue-choice':'dialogue-tiles',ids,null,{ids,learningHome:'questions'});return;}
 if(method==='mixed'){state.learningReturn='mixed';exStart('exam');return;}
 const grammar=method.startsWith('grammar'),home=grammar?'grammar':'pictures',s=learningScope(home),scenes=grammar?grammarScenes(s):pictureScenes(s),items=grammar?grammarExercises(s):pictureExercises(s),stage=method.endsWith('example')?'example':method.includes('independent')?'write':'practice';state.learningReturn=home;
 if((grammar&&s.group==='questions'||!grammar&&s.topic!=='multiple')&&!method.includes('independent')){
  if(stage==='example'){state.learningExamples=home;render();document.getElementById('learning-examples')?.focus();return;}
  const ids=scenes.map(q=>q.id);if(!ids.length)return;startActivity(method.endsWith('matching')?'dialogue-choice':'dialogue-tiles',ids,null,{ids,learningHome:home});return;
 }
 if(grammar&&s.group==='order'&&stage==='example'){state.learningExamples='grammar';render();document.querySelector('[data-pattern-example]')?.focus();return;}
 if(grammar&&s.group==='order'&&stage!=='example'){
  const ids=items.map(q=>q.sourceRefs.find(r=>r.dataset==='sentences').id);if(!ids.length)return;state.view='sentences';state.filter.ch=s.chapter;state.pattern='all';begin('sentences',ids);state.round.learningGuided=stage==='practice';state.round.assisted=stage==='practice';if(stage==='practice')state.round.hint=true;render();return;
 }
 launchExistingExercises((grammar&&s.group==='questions'||!grammar&&s.topic!=='multiple')?independentSceneExercises(scenes,method.endsWith('whole')):items,stage,home);
}
function learningChange(key,field,value){const s=learningScope(key);if(field!=='chapter'&&s[field]===value)return;s[field]=field==='chapter'?normalizeChapters(value,learningChapters(key)):value;s.page=0;s.notice=false;if(field==='group')s.topic='all';normalizeLearningScope(key);state.learningExamples=null;save();render();}

document.addEventListener('input',e=>{const d=e.target.dataset;if(d.learningSearch){const s=learningScope(d.learningSearch);s.search=e.target.value;s.page=0;normalizeLearningScope(d.learningSearch);save();render();}});
document.addEventListener('click',e=>{const t=e.target.closest('[data-learning-start],[data-learning-group],[data-learning-page],[data-learning-pattern],[data-related-scene]');if(!t||t.disabled)return;const d=t.dataset;if(d.learningStart){state.learningLaunchScope=d.scope;learningStart(d.learningStart);}else if(d.learningGroup)learningChange(d.scope,'group',d.learningGroup);else if(d.learningPage){learningScope(d.learningPage).page=Number(d.page);render();}else if(d.learningPattern){const s=learningScope('grammar');s.group='order';s.topic=FAMILY_BY_PATTERN.get(d.learningPattern);state.filter.ch=s.chapter;state.pattern=d.learningPattern;const ids=SENTENCES.filter(x=>x.pattern===d.learningPattern&&matchesChapter(x,s.chapter)).map(x=>x.id);if(ids.length){state.learningReturn='grammar';state.view='sentences';begin('sentences',ids);render();}}else if(d.relatedScene){const q=DIALOGUE_ENTRIES.find(q=>q.id===d.relatedScene),meta=SCENE_META.get(q.id);if(meta.home==='grammar'){learningScope('questions').chapter='all';navigate('questions');}else{const s=learningScope('pictures');s.chapter='all';s.group=meta.home;s.topic=meta.topic;s.page=Math.floor(pictureScenes(s).findIndex(x=>x.id===q.id)/4);navigate('pictures');}}});
document.addEventListener('click',e=>{if(!e.target.closest('[data-number-recall]'))return;const ids=new Set(numberSelection().items.map(q=>q.id));launchExistingExercises(EXAM_BANK.filter(q=>q.number&&ids.has(q.number.id)),'write','number-menu');});
// Bilingual labels are shared by navigation, accessibility text and legacy routes.
for(const g of LEARNING_TAXONOMY){ZH_HANT[g.label]=g.zh;ZH_HANT[g.description]=g.descriptionZh;for(const s of g.subgroups)ZH_HANT[s.label]=s.zh;}
Object.assign(ZH_HANT,{
 'Grammar & Sentences':'文法與句子','Pictures & Dialogue':'圖片與對話','Word reference':'詞語參考','Timed practice':'計時練習','Mixed practice':'綜合練習',
 'Learn words, meanings, readings and written forms.':'學習詞彙、意思、讀音與書寫形式。','Learn sentence patterns and complete or construct sentences.':'學習句型，完成或組成句子。','Interpret pictures and respond in everyday situations.':'理解圖片，回應日常情境。','Explore number readings and practise recalling them.':'探索數字讀音，並練習回想。','Practise vocabulary and sentence order with a time limit.':'在時限內練習詞彙與句子語序。','Combine grammar, question words, readings and kanji recall.':'綜合文法、疑問詞、讀音與漢字回想。','Browse every lexical record using the same word groups.':'使用相同的詞語分類查閱全部詞條。',
 'Chapters 1–2 · 15 minutes · 20 points':'第1–2課 · 15分鐘 · 20分','20 points':'20分','Best timed practice':'計時練習最佳成績','Resume timed practice':'繼續計時練習','Start timed practice':'開始計時練習','New timed practice':'新一輪計時練習','Timed practice complete':'計時練習完成','About practice':'關於練習','Learning & practice':'學習與練習','Chapters 1–6 · Timed practice: Chapters 1–2':'第1–6課 · 計時練習：第1–2課',
 'Hiragana':'平假名','Kanji / X':'漢字／X','Your answers and the remaining time are saved.':'答案與剩餘時間會自動儲存。','Practise vocabulary and sentence order. Your answers and the remaining time are saved.':'練習詞彙與句子語序。答案與剩餘時間會自動儲存。','Chapters 1–2 · 15 minutes':'第1–2課 · 15分鐘',
 'One field is correct: 0.5 points.':'答對一欄，得0.5分。','No kanji? Leave the written-form field blank or enter X.':'沒有漢字？將書寫欄留空或輸入X。','Use hiragana for the reading.':'讀音使用平假名。','Write hiragana and kanji / X. 0.5 points for each field.':'寫出平假名與漢字／X，每欄0.5分。'
});
function learningBackLabel(){return ({grammar:nL('Back to Grammar & Sentences','返回文法與句子'),questions:nL('Back to Question Words','返回疑問詞'),quiz2:nL('Back to Quiz 2 Revision','返回測驗二溫習'),pictures:nL('Back to Pictures & Dialogue','返回圖片與對話'),mixed:nL('Back to Mixed practice','返回綜合練習'),'number-menu':nL('Back to Numbers','返回數字'),bank:nL('Back to Word reference','返回詞語參考'),'vocabulary-content':nL('Back to Vocabulary','返回詞彙')})[state.learningReturn]||nL('Back to practice','返回練習');}
function restoredNumberScope(snapshot){const old=snapshot.numberSelection||{};if(snapshot.learningSchema>=2)return {type:old.type||'all',chapter:normalizeChapters(old.chapter)};return {type:old.browse==='category'?old.type||'all':'all',chapter:normalizeChapters(old.browse==='chapter'?old.chapter:'all')};}
// Keep useful usage guidance while removing editorial/citation wording from word notes.
const LEARNER_WORD_NOTES={
 '4-13':['Use after an hour number; this suffix is not an independent noun.','接在時刻數字後；此後綴不是獨立名詞。'],
 '4-14a':['Choose the minute-counter reading according to the preceding number.','分鐘量詞的讀音依前面的數字而變。'],
 '4-17':['Use なんぷん, not なんふん.','使用「なんぷん」，不要寫成「なんふん」。'],
 '4-22a':['These are alternative word forms, rather than optional kana.','這些是不同的詞形，不是可省略的假名。'],
 '4-23':['Do not add に to this relative-day expression.','此相對日期表達不加「に」。'],
 '4-24':['Do not add に to this relative-day expression.','此相對日期表達不加「に」。'],
 '4-28':['Do not add に. Use X for the written-form field.','不加「に」。書寫形式欄填X。'],
 '4-c1':['Used in 電話番号 (telephone number).','用於「電話番号」（電話號碼）。'],
 '4-r2':['Use ペキン, not ベイジン.','使用「ペキン」，不要寫成「ベイジン」。'],
 '4-r5':['A restaurant name. No kanji form is required.','餐廳名稱，不需漢字形式。']
};
function learningWordNote(word){return LEARNER_WORD_NOTES[word.id]?nL(...LEARNER_WORD_NOTES[word.id]):translateText(safeLearningNote(word.note));}
