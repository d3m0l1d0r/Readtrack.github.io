// Entirely fictional. This module is loaded only by the isolated demonstration.
export async function seedDemo(records){
 if(records.getItem('readtrack_v1'))return;
 const now=new Date(),day=n=>new Date(now.getFullYear(),now.getMonth(),n,12),date=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
 const books=[['Caminhos da atenção','Clara Vale','Psicologia'],['O jardim das ideias','Caio Lima','Literatura'],['Mapas do conhecimento','Lia Costa','Educação']].map(([title,author,category],i)=>({id:'demo-'+i,title,author,category,totalPages:240,currentPage:80+i*35,status:i===1?'done':'doing',startDate:date(day(1)),finishDate:i===1?date(day(Math.min(8,now.getDate()))):'',cover:'',createdAt:day(1).getTime(),lastReadAt:now.getTime()-i*60000}));
 const sessions=[];for(let n=1;n<=now.getDate();n++)if(n%4!==0)sessions.push({id:'demo-session-'+n,bookId:books[n%3].id,startTime:day(n).getTime(),duration:(15+n%5*5)*60000,pagesRead:8+n%7*3,startPage:0,endPage:8+n%7*3,pomodoroCycles:1});
 await records.setItemAsync('readtrack_v1',JSON.stringify({books,articles:[],sessions,goals:[{id:'demo-goal',type:'pagesDay',target:20,name:'Leitura diária',deadline:'',manual:false}],set:{nav:'lado',calendarGoal:'demo-goal'}}));
 await records.setItemAsync('readtrack.onboarding.v1','done');
}

export async function showDemoRecap(doc,api){
 const [{monthlyRecap,currentMonth},{drawRecap,recapPalette}]=await Promise.all([import('./reading-recap-model.mjs'),import('./reading-recap-canvas.js')]);
 const section=doc.createElement('section');section.className='card demo-recap';const heading=doc.createElement('h2');heading.textContent='Sua leitura vira uma história';
 const text=doc.createElement('p');text.textContent='Retrospectiva ilustrativa com dados fictícios. Personalize e gere a sua na Biblioteca.';
 const canvas=doc.createElement('canvas');canvas.setAttribute('aria-label','Retrospectiva mensal de demonstração');canvas.setAttribute('role','img');
 const button=doc.createElement('button');button.type='button';button.dataset.readingRecap='';button.textContent='Personalizar retrospectiva';section.append(heading,text,canvas,button);doc.querySelector('#pg').append(section);
 await drawRecap(canvas,monthlyRecap(api.monthlyShareSnapshot(),currentMonth()),{format:'feed',palette:recapPalette('night','#60A5FA'),covers:false,branding:false,name:''});
 doc.documentElement.dataset.demoRecapReady='true';
}
