// Entirely fictional. This module is loaded only by the isolated demonstration.
export async function seedDemo(records){
 if(records.getItem('readtrack_v1'))return;
 const now=new Date(),day=n=>new Date(now.getFullYear(),now.getMonth(),n,12),date=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
 const books=[['Caminhos da atenção','Clara Vale','Psicologia'],['O jardim das ideias','Caio Lima','Literatura'],['Mapas do conhecimento','Lia Costa','Educação']].map(([title,author,category],i)=>({id:'demo-'+i,title,author,category,totalPages:240,currentPage:80+i*35,status:i===1?'done':'doing',startDate:date(day(1)),finishDate:i===1?date(day(Math.min(8,now.getDate()))):'',cover:'',createdAt:day(1).getTime(),lastReadAt:now.getTime()-i*60000}));
 const sessions=[];for(let n=1;n<=now.getDate();n++)if(n%4!==0)sessions.push({id:'demo-session-'+n,bookId:books[n%3].id,startTime:day(n).getTime(),duration:(15+n%5*5)*60000,pagesRead:8+n%7*3,startPage:0,endPage:8+n%7*3,pomodoroCycles:1});
 await records.setItemAsync('readtrack_v1',JSON.stringify({books,articles:[],sessions,goals:[{id:'demo-goal',type:'pagesDay',target:20,name:'Leitura diária',deadline:'',manual:false}],set:{nav:'lado',calendarGoal:'demo-goal'}}));
 await records.setItemAsync('readtrack.onboarding.v1','true');
}
