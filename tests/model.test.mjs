import test from "node:test";
import assert from "node:assert/strict";
import {
  PUZZLES,legal,jump,moves,phase,newGame
}
from "../site/model.mjs";
const witnesses=[[[15,5],[12,2],[2,0],[0,10],[10,12]],[[20,10],[4,
14],[17,15],[15,5],[5,7],[7,9],[14,4]],[[7,9],[0,10],[9,19],[19,17],
[10,12],[1,11],[12,22],[11,21],[22,20]]];
test("independent finite board oracle",()=>{
  for(let mask=0;
  mask<4096;
  mask++){
    const b=Array.from({
      length:12
    },(_,i)=>i).filter(i=>mask&(1<<i));
    for(let a=0;
    a<25;
    a++)for(let z=0;
    z<25;
    z++){
      let r=Math.floor(a/5),c=a%5,x=Math.floor(z/5),y=z%5;
      let valid=b.includes(a)&&!b.includes(z)&&
        ((Math.abs(x-r)===2&&c===y)||(r===x&&Math.abs(y-c)===2))&&b.includes((a+z)/2);
      assert.equal(legal(b,a,z),valid);
      if(valid){
        let want=new Set(b);
        want.delete(a);
        want.delete((a+z)/2);
        want.add(z);
        assert.deepEqual(jump(b,a,z),[...want].sort((x,y)=>x-y));
      }
      else assert.equal(jump(b,a,z),null);
    }
  }
});
test("three exact authored witnesses and counts",()=>{
  for(const [n,p] of PUZZLES.entries()){
    let memo=new Map();
    function count(b){
      if(b.length===1)return +(b[0]===p.goal);
      let k=b.join();
      if(memo.has(k))return memo.get(k);
      let c=0;
      for(let [a,z] of moves(b))c+=count(jump(b,a,z));
      memo.set(k,c);
      return c
    }
    assert.equal(count(p.start),[4,5,622][n]);
    assert.equal(memo.size,[29,44,283][n]);
    let g=newGame(p.id);
    for(let [a,z] of witnesses[n]){
      assert.equal(g.press(a),"Peg selected");
      assert.equal(g.press(z),"Jump completed");
    }
    assert.equal(g.state.phase,"solved");
    assert.equal(g.state.history,witnesses[n].length);
    assert.ok(g.undo());
    assert.equal(g.state.history,witnesses[n].length-1);
    g.reset();
    assert.deepEqual(g.state.board,p.start);
  }
});
test("no change, clear, dead end, defensive snapshot",()=>{
  let g=newGame("aurora");
  assert.equal(g.press(24),"Select a peg first");
  g.press(1);
  assert.equal(g.press(24),"Illegal jump");
  assert.equal(g.state.history,0);
  g.clear();
  assert.equal(g.state.selected,null);
  g.state.board.pop();
  assert.equal(g.state.board.length,6);
  assert.equal(phase([2],12),"deadend");
  assert.equal(phase([12],12),"solved");
  assert.throws(()=>newGame("unknown"));
  assert.equal(legal([1,2],-1,3),false);
});
