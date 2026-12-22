const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});
 try{
 for(const width of [320,360,393,412,768,1280]){
  const context=await browser.newContext({viewport:{width,height:844},deviceScaleFactor:1,isMobile:width<600,hasTouch:width<600});
  const page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('file://'+path.resolve('index.html'));
  await page.waitForSelector('#playerName');
  const validate=async label=>{
   const layout=await page.evaluate(()=>{
    const vw=document.documentElement.clientWidth;
    const boxes=[...document.querySelectorAll('.shell,#app,.game-layout,.game-main,.game-sidebar,.player-list,.question-card,.message,.cards,.answer,.controls,.round-clock,.pause-banner,.victory-hero,.standings,.final-actions')].filter(e=>e.getClientRects().length);
    return {vw,scrollWidth:document.documentElement.scrollWidth,
      overflow:boxes.filter(e=>{let b=e.getBoundingClientRect();return b.left < -1 || b.right > vw+1 || ((e.matches('.question-card,.answer,.message')||e.matches('.player-list')&&innerWidth<=570)&&e.scrollWidth>e.clientWidth+2)}).map(e=>({class:e.className,w:e.clientWidth,scroll:e.scrollWidth,right:e.getBoundingClientRect().right}))};
   });
   assert(layout.scrollWidth<=layout.vw+1,`${width} ${label} page horizontal overflow: ${JSON.stringify(layout)}`);
   assert.equal(layout.overflow.length,0,`${width} ${label} panel overflow: ${JSON.stringify(layout)}`);
   console.log(`PASS ${width}px ${label}: viewport=${layout.vw} scroll=${layout.scrollWidth}`);
  };
  await validate('home');
  assert.equal(await page.locator('#timerSolo').inputValue(),'90');
  assert.equal(await page.locator('#timerOnline').inputValue(),'90');
  await page.evaluate(()=>{
   mode='solo';setup('Testovací analytik s dlhším menom','',5);
   for(let i=0;i<7;i++) addBot();
   state.players.forEach(p=>p.bot=false);
   startGame();
   // Stress layout with the longest prompt, longest answer cards, and maximum players.
   const longestQ=questions.map((q,i)=>({i,length:q[0].length})).sort((a,b)=>b.length-a.length)[0].i;
   const longestA=answers.map((a,i)=>({i,len:a.length})).sort((a,b)=>b.len-a.len).slice(0,7).map(a=>a.i);
   state.q=longestQ;state.judge=state.players[1].id;state.players[0].hand=longestA;state.phase='answer';state.submissions={};sync();
  });
  await validate('answer phase, 8 players and longest cards');
  await page.locator('button[data-act^="select:"]').first().click();
  await validate('selected card & fixed action');
  if(width===393)await page.screenshot({path:'mobile-layout-393.png',fullPage:true});
  await page.evaluate(()=>{
   state.judge=me;state.phase='judge';state.choices=state.players.slice(1).map((p,i)=>({id:'c'+i,player:p.id,cards:state.players[0].hand.slice(0,2)}));sync();
  });
  await validate('judge phase, seven two-card responses');
  await page.locator('button[data-act^="judge:"]').first().click();
  await validate('result');
  await page.evaluate(()=>{state.round=10;state.players[0].score=state.target-1;sync()});
  assert.equal(await page.locator('.near-win').count(),1);
  await page.locator('button[data-act="next"]').click();
  await validate('10-round break');
  await page.locator('button[data-act^="select:"]').nth(0).click();
  await page.locator('button[data-act^="select:"]').nth(1).click();
  await validate('two selected joker cards');
  await page.locator('button[data-act="exchange"]').click();
  await validate('joker exchanged');
  await page.locator('button[data-act="ready"]').click();
  await page.evaluate(()=>{for(const p of state.players.slice(1))readyBreak(p.id,10)});
  await validate('round 11 with new timer');
  await page.evaluate(()=>{
    state.players[0].score=state.target-1;state.judge=state.players[1].id;
    for(const p of state.players)if(state.phase==='answer'&&p.id!==state.judge)submit(p.id,p.hand.slice(0,questions[state.q][1]),state.round);
    judge(state.judge,state.choices.find(c=>c.player===me).id,state.round);
  });
  assert.equal(await page.locator('.victory-hero h1').count(),1);
  await validate('final winner');
  const previous=await page.evaluate(()=>historyWire(localHistory(state.players[0].name)));
  await page.locator('button[data-act="restart"]').click();
  await validate('rematch settings');
  assert.equal(await page.locator('#lobbyTimer').inputValue(),'90');
  await page.locator('button[data-act="start"]').click();
  assert(await page.evaluate(prev=>state.players[0].hand.every(i=>!prev.answers.includes(answerKeys[i]))&&!prev.questions.includes(questionKeys[state.q]),previous),'rematch prioritizes unseen history');
  await validate('rematch new cards');
  assert.deepEqual(errors,[],'uncaught browser errors');
  await context.close();
 }
 assert(true);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
