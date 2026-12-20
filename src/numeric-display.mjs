const nonnegative=value=>Number.isFinite(Number(value))?Math.max(0,Number(value)):0;
export function timerClock(milliseconds,countdown=false){
 const seconds=(countdown?Math.ceil:Math.floor)(nonnegative(milliseconds)/1000);
 return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
}
export function remainingRing(remaining,duration,done=false){
 const ratio=done?0:Math.min(1,nonnegative(remaining)/Math.max(1,nonnegative(duration)));
 return 565.5*(1-ratio);
}
export function readingPercent(current,total){
 const pages=nonnegative(total);return pages?Math.max(0,Math.min(100,Math.round(nonnegative(current)/pages*100))):0;
}
export const completedMinutes=milliseconds=>Math.floor(nonnegative(milliseconds)/60000);
export function goalDisplayProgress(goal,rawValue){
 const raw=nonnegative(rawValue),target=Math.max(1e-9,nonnegative(goal.target));
 const value=goal.type==='minDay'?Math.floor(raw):goal.type==='hoursWeek'?Math.floor(raw*10+1e-9)/10:raw;
 const percent=goal.manual||raw>=target?100:Math.min(99,Math.max(0,Math.round(raw/target*100)));
 return {value,percent};
}
