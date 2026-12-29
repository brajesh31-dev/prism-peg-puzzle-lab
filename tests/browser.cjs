const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),
http=require("node:http"),{
  chromium
}
=require("playwright");
const root=path.resolve(__dirname,"../site"),prefix="/prism-peg-puzzle-lab/",
known=new Set(fs.readdirSync(root,{
  recursive:true
}).filter(f=>fs.statSync(path.join(root,f)).isFile())),mime={
  ".html":"text/html",".mjs":"text/javascript",".css":"text/css",".svg":"image/svg+xml",
  ".xml":"application/xml",".txt":"text/plain"
};
const server=http.createServer((req,res)=>{
  let u=new URL(req.url,"http://localhost"),file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  let ok=known.has(file);
  if(!ok)file="404.html";
  res.writeHead(ok?200:404,{
    "Content-Type":mime[path.extname(file)]||"text/plain"
  });
  res.end(fs.readFileSync(path.join(root,file)));
});
const witness=[[[15,5],[12,2],[2,0],[0,10],[10,12]],[[20,10],[4,14],
[17,15],[15,5],[5,7],[7,9],[14,4]],[[7,9],[0,10],[9,19],[19,17],[10,
12],[1,11],[12,22],[11,21],[22,20]]],ids=["aurora","cobalt","ember"],
starts=[6,8,10];
async function journey(browser,url,width,motion){
  let context=await browser.newContext({
    viewport:{
      width,height:850
    },hasTouch:width<=390,reducedMotion:motion
  });
  let page=await context.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  assert.equal((await page.goto(url)).status(),200);
  let cell=i=>page.locator('.socket[data-index="'+i+'"]'),read=id=>page.locator("#"+id).textContent();
  await cell(0).waitFor();
  assert.equal(await page.locator(".socket").count(),25);
  assert.equal(await read("pegs"),"6");
  assert.equal(await page.locator("#undo").isDisabled(),true);
  await cell(0).focus();
  await page.keyboard.press("ArrowRight");
  assert.equal(await page.locator(":focus").getAttribute("data-index"),
  "1");
  await page.keyboard.press("Space");
  assert.equal(await cell(1).getAttribute("aria-pressed"),"true");
  await page.keyboard.press("Escape");
  assert.equal(await cell(1).getAttribute("aria-pressed"),"false");
  for(let n=0;
  n<3;
  n++){
    await page.locator("#level").selectOption({
      value:ids[n]
    });
    assert.equal(await read("pegs"),String(starts[n]));
    for(let i=0;
    i<witness[n].length;
    i++){
      let [a,z]=witness[n][i];
      if(width<=390){
        await cell(a).tap();
        await cell(z).tap();
      }
      else{
        await cell(a).focus();
        await page.keyboard.press("Enter");
        assert.equal(await cell(z).getAttribute("data-landing"),"true");
        await cell(z).click();
      }
      assert.equal(await read("jumps"),String(i+1));
      assert.equal(await read("pegs"),String(starts[n]-i-1));
    }
    assert.equal(await read("state"),"solved");
    assert.equal(await page.locator(".socket[data-occupied=true][data-target=true]").count(),
    1);
    await page.locator("#undo").click();
    assert.equal(await read("pegs"),"2");
    await page.locator("#reset").click();
    assert.equal(await read("pegs"),String(starts[n]));
    assert.equal(await read("jumps"),"0");
  }
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),
  true);
  assert.equal((await page.goto(url+"absent")).status(),404);
  assert.deepEqual(errors,[]);
  await context.close();
}
(async()=>{
  assert.ok(process.env.CHROMIUM_PATH);
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  let browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH,headless:true,args:["--no-sandbox"]
  });
  try{
    for(let width of [1280,768,390,320])for(let motion of ["reduce","no-preference"])await journey(browser,
    "http://127.0.0.1:"+server.address().port+prefix,width,motion);
  }
  finally{
    await browser.close();
    server.close();
  }
})().catch(e=>{
  console.error(e);
  server.close();
  process.exitCode=1;
});
