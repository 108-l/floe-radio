import { box, line, label, heavy, MILK, MINT, SKY, NAVY } from './paint.js';
import { controlButton, key } from './booth.js';
import { granite } from './granite.js';
import { calls } from './match.js';

export function overlay(c,ui) {
  ui.zones=[];
  const help=ui.modal==='help', options=ui.modal==='options';
  box(c,0,0,1280,800,0,'#04162daa');
  box(c,330,67,630,678,25,'#041428');
  box(c,330,60,630,675,25,'#102e49','#78aecb',2);
  const btn=(...args)=>controlButton(c,ui,...args);
  const say=(s,y,col='#bed9ea',size=18)=>label(c,s,370,y,size,col,'left',600,546);
  heavy(c,help?'How to play':options?'Options':'Choose a match',369,118,38,MILK,'left',444,-.09);
  btn('close',869,92,54,44,'×','soft',29);
  line(c,[369,159,921,159],'#457792');
  if(help) {
    say('Slide closer to the centre than the other team.',192,MINT,21);
    say('Only the closest team scores. Count every stone touching',227);
    say('the house that beats the nearest opposing stone.',252);
    for(const [i,[k,t]] of [
      ['Mouse','Click ice to draw or a stone to hit. Drag to adjust.'],
      ['←  →','Fine aim. Up / down changes weight.'],
      ['Q  E','Adjust curl. X straightens. G / D / T set weight.'],
      ['Space','Throw. Hold again to sweep farther and straighter.'],
      ['F  R','Hold F for fast play. R replays the last shot.']
    ].entries()) {key(c,410,300+i*43,k,80);label(c,t,469,300+i*43,17,MILK,'left',600,454);}
    say('Three ends, four stones each. Ties add an extra end.',524);
    say('Hammer throws last. The non-scoring team gets it next.',550);
    say('Blank ends keep the hammer. On the first three throws,',576);
    say('removing an opposing free guard restores the ice.',602);
    say('Press B to place far guards on the full sheet.',628);
    btn('closeHelp',370,658,550,47,'Back to the ice','go');
  } else if(options) {
    say('Shot preview',203,MINT,21);
    say('Show the predicted finish and roll after contact.',233);
    btn('guide',370,260,550,50,ui.guided?'Finish marker on':'Finish marker off');
    say('Motion',359,MINT,21);
    say('Keep the house still and follow the delivery on a strip.',390);
    btn('reduced',370,421,550,50,ui.reduced?'Fixed camera':'Follow camera');
    say('Rink sounds',520,MINT,21);
    btn('sound',370,552,550,50,ui.muted?'Off':'On');
    btn('closeOptions',370,658,550,47,'Back to the ice','go');
  } else {
    say('3 ends  ·  4 rocks each',193,MINT,19);
    btn('hammer',648,172,272,38,'First hammer    '+(ui.hammer==null?'Default':ui.hammer?'Owls':'Foxes'),'soft',16);
    btn('solo',370,224,266,60,'vs Club skip','go',22);
    btn('pro',650,224,270,60,'vs Pro skip','soft',22);
    btn('duo',370,307,550,56,'Two players  ·  pass the keyboard');
    say('Late-end challenges',413,MINT,20);
    for(let i=0;i<3;i++) {
      btn('call'+i,370,444+59*i,550,44,'','soft');
      granite(c,397,467+i*59,12,0,-.5);
      label(c,calls[i].name,425,466+i*59,18,MILK,'left',800,134);
      label(c,calls[i].objective,913,466+i*59,15,'#badaeb','right',500,340);
    }
    btn('practice',370,651,265,50,'Draw practice');
    btn('options',650,651,270,50,'Options');
  }
}
