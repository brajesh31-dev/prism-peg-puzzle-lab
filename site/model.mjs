export const PUZZLES=Object.freeze([
{
  id:"aurora",name:"Aurora Lens",start:[1,7,10,11,12,15],goal:12
},
{
  id:"cobalt",name:"Cobalt Gate",start:[4,6,8,9,15,16,17,20],goal:4
},
{
  id:"ember",name:"Ember Prism",start:[0,1,5,6,7,8,11,14,16,18],goal:20
}
].map(p=>Object.freeze({
  ...p,start:Object.freeze(p.start)
})));
export const inside=i=>Number.isInteger(i)&&i>=0&&i<25;
export function legal(board,from,to){
  if(!inside(from)||!inside(to)||!board.includes(from)||board.includes(to))return false;
  const dr=Math.floor(to/5)-Math.floor(from/5),dc=to%5-from%5;
  return ((Math.abs(dr)===2&&dc===0)||(Math.abs(dc)===2&&dr===0))&&board.includes((from+to)/2);
}
export function moves(board){
  return board.flatMap(from=>Array.from({
    length:25
  },(_,to)=>to).filter(to=>legal(board,from,to)).map(to=>[from,to]));
}
export function jump(board,from,to){
  if(!legal(board,from,to))return null;
  return [...board.filter(i=>i!==from&&i!==(from+to)/2),to].sort((a,
  b)=>a-b);
}
export function phase(board,goal){
  return board.length===1&&board[0]===goal?"solved":moves(board).length===0?"deadend":"active";
}
export function newGame(id){
  const p=PUZZLES.find(q=>q.id===id);
  if(!p)throw new TypeError("Unknown puzzle");
  let board=[...p.start],history=[],selected=null;
  return Object.freeze({
    puzzle:p,get state(){
      return {
        board:[...board],history:history.length,selected,phase:phase(board,
        p.goal),moves:moves(board).length
      };
    },press(i){
      if(!inside(i)||phase(board,p.goal)!=="active")return "No change";
      if(board.includes(i)){
        selected=selected===i?null:i;
        return selected===null?"Selection cleared":"Peg selected";
      }
      if(selected===null)return "Select a peg first";
      const next=jump(board,selected,i);
      if(!next)return "Illegal jump";
      history.push({
        board,selected
      });
      board=next;
      selected=null;
      return "Jump completed";
    },clear(){
      selected=null;
    },undo(){
      if(!history.length)return false;
      const prior=history.pop();
      board=prior.board;
      selected=prior.selected;
      return true;
    },reset(){
      board=[...p.start];
      history=[];
      selected=null;
    }
  });
}
