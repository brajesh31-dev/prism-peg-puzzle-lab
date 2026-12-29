import {
  PUZZLES,newGame,legal
}
from "./model.mjs";
const $=id=>document.getElementById(id), board=$("board"), level=$("level"),
cells=[];
let game,focus=0;
for(const p of PUZZLES){
  const opt=document.createElement("option");
  opt.value=p.id;
  opt.textContent=p.name;
  level.append(opt);
}
for(let i=0;
i<25;
i++){
  const b=document.createElement("button");
  b.type="button";
  b.className="socket";
  b.dataset.index=String(i);
  b.addEventListener("click",()=>{
    focus=i;
    show(game.press(i));
  });
  b.addEventListener("focus",()=>{
    focus=i;
    cells.forEach((c,j)=>c.tabIndex=j===i?0:-1);
  });
  b.addEventListener("keydown",e=>{
    let next=i;
    if(e.key==="ArrowLeft"&&i%5>0)next=i-1;
    else if(e.key==="ArrowRight"&&i%5<4)next=i+1;
    else if(e.key==="ArrowUp"&&i>=5)next=i-5;
    else if(e.key==="ArrowDown"&&i<20)next=i+5;
    else if(e.key==="Home")next=i-i%5;
    else if(e.key==="End")next=i-i%5+4;
    else if(e.key==="Escape"){
      e.preventDefault();
      game.clear();
      show("Selection cleared");
      return;
    }
    else if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key))return;
    e.preventDefault();
    cells[next].focus();
  });
  board.append(b);
  cells.push(b);
}
function show(message){
  const s=game.state;
  cells.forEach((b,i)=>{
    const occupied=s.board.includes(i),target=i===game.puzzle.goal,landing=s.selected!==null&&legal(s.board,
    s.selected,i);
    b.dataset.occupied=String(occupied);
    b.dataset.target=String(target);
    b.dataset.landing=String(landing);
    b.setAttribute("aria-pressed",String(s.selected===i));
    b.setAttribute("aria-label","Row "+(Math.floor(i/5)+1)+", column "+(i%5+1)+", "+(occupied?"peg":"empty")+
      (target?", target":"")+(landing?", legal landing":""));
    b.tabIndex=i===focus?0:-1;
    b.textContent=occupied?"●":target?(landing?"⟐":"◎"):landing?"◇":"·";
  });
  $("pegs").textContent=s.board.length;
  $("jumps").textContent=s.history;
  $("available").textContent=s.moves;
  $("state").textContent=s.phase;
  $("undo").disabled=s.history===0;
  $("status").textContent=s.phase==="solved"?"Target restored. One prism remains.":
    s.phase==="deadend"?"No legal jumps remain. Undo or reset.":message;
}
function open(){
  game=newGame(level.value);
  focus=0;
  show("Select a glass peg.");
}
level.addEventListener("change",open);
$("undo").addEventListener("click",()=>{
  game.undo();
  show("Previous jump restored.");
});
$("reset").addEventListener("click",()=>{
  game.reset();
  show("Opening plate restored.");
});
open();
