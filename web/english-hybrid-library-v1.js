/* Hybrid English dictionary, offline personal bookshelf, 504-style vocabulary path and original graded stories */
(()=>{'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const words=[
['ability','توانایی','She has the ability to learn quickly.'],['achieve','دست یافتن؛ به دست آوردن','You can achieve your goal with practice.'],['active','فعال','The students are active in class.'],['adventure','ماجراجویی','Reading can be an adventure.'],['advice','نصیحت؛ توصیه','My teacher gave me useful advice.'],['ancient','باستانی','We visited an ancient city.'],['appear','ظاهر شدن','Stars appear at night.'],['approach','نزدیک شدن؛ رویکرد','We need a new approach to this problem.'],['argue','بحث کردن؛ استدلال کردن','They argue about the best answer.'],['avoid','اجتناب کردن','Avoid using your phone while studying.'],['benefit','فایده؛ سود','Exercise has many benefits.'],['brave','شجاع','The brave child helped his friend.'],['calculate','محاسبه کردن','Calculate the total cost.'],['career','حرفه؛ مسیر شغلی','Teaching is a meaningful career.'],['cause','علت؛ باعث شدن','What caused the problem?'],['celebrate','جشن گرفتن','We celebrate the end of the school year.'],['challenge','چالش','Learning a language is a challenge.'],['choice','انتخاب','You have a choice.'],['compare','مقایسه کردن','Compare the two pictures.'],['complete','کامل؛ تکمیل کردن','Please complete the exercise.'],['concentrate','تمرکز کردن','I concentrate better in a quiet room.'],['confident','بااعتمادبه‌نفس','She feels confident before the test.'],['consider','در نظر گرفتن','Consider all the options.'],[' create','خلق کردن','Students create a short story.'],['curious','کنجکاو','Curious children ask questions.'],['decide','تصمیم گرفتن','We decide together.'],['discover','کشف کردن','Scientists discover new things.'],['effort','تلاش','Success needs time and effort.'],['environment','محیط زیست؛ محیط','We should protect the environment.'],['excellent','عالی','You did an excellent job.'],['experience','تجربه','Travel is a valuable experience.'],['explain','توضیح دادن','Can you explain this rule?'],['familiar','آشنا','This word looks familiar.'],['freedom','آزادی','Freedom comes with responsibility.'],['generous','بخشنده','Our neighbor is generous.'],['goal','هدف','My goal is to speak English well.'],['improve','بهبود دادن','Reading helps improve vocabulary.'],['include','شامل بودن؛ گنجاندن','The price includes breakfast.'],['increase','افزایش دادن','Practice can increase your speed.'],['instead','به‌جای آن','Use a pencil instead of a pen.'],['knowledge','دانش','Knowledge grows when we share it.'],['mention','ذکر کردن','Please mention your name.'],['necessary','ضروری','Sleep is necessary for health.'],['notice','متوجه شدن؛ اطلاعیه','Did you notice the change?'],['opportunity','فرصت','This is a good opportunity to learn.'],['patient','صبور؛ بیمار','Be patient with yourself.'],['perform','اجرا کردن؛ انجام دادن','The students perform a short play.'],['popular','محبوب','Football is popular in many countries.'],['prevent','جلوگیری کردن','Washing hands can prevent illness.'],['probably','احتمالاً','It will probably rain today.'],['provide','فراهم کردن','The library provides free books.'],['purpose','هدف؛ منظور','What is the purpose of this lesson?'],['realize','درک کردن؛ متوجه شدن','I realize my mistake now.'],['receive','دریافت کردن','Did you receive my message?'],['recommend','پیشنهاد کردن','I recommend this story.'],['reduce','کاهش دادن','We should reduce waste.'],['require','نیاز داشتن؛ لازم داشتن','This task requires careful reading.'],['respect','احترام گذاشتن؛ احترام','Respect other people’s ideas.'],['responsible','مسئول','We are responsible for our choices.'],['result','نتیجه','The result was better than expected.'],['similar','مشابه','The two words have similar meanings.'],['solution','راه‌حل','Let’s find a solution.'],['support','حمایت کردن؛ پشتیبانی','Friends support each other.'],['survive','زنده ماندن','Some plants survive in dry places.'],['though','اگرچه','Though it was late, we kept reading.'],['various','گوناگون','The shop sells various kinds of fruit.'],['wonder','تعجب کردن؛ شگفتی','I wonder why the sky is blue.'],['wonderful','شگفت‌انگیز','We had a wonderful day.'],['achieve','موفق شدن؛ دست یافتن','Hard work helps us achieve our goals.'],['borrow','قرض گرفتن','Can I borrow your dictionary?'],['collect','جمع‌آوری کردن','We collect books for the school library.'],['danger','خطر','The sign warns us about danger.'],['develop','توسعه دادن؛ رشد کردن','Children develop new skills through play.'],['education','آموزش؛ تحصیل','Education opens many doors.'],['famous','مشهور','The writer is famous around the world.'],['generally','عموماً','Generally, the buses are on time.'],['honest','صادق','An honest person tells the truth.'],['imagine','تصور کردن','Imagine a world without books.'],['journey','سفر','The journey took two hours.'],['language','زبان','Language connects people.'],['memory','حافظه؛ خاطره','Music can bring back a memory.'],['opinion','نظر','What is your opinion?'],['prepare','آماده کردن','Prepare your bag tonight.'],['quality','کیفیت','The quality of the paper is good.'],['science','علوم؛ علم','Science helps us understand nature.'],['tradition','سنت','This is an old family tradition.'],['valuable','ارزشمند','Time is valuable.'],['volunteer','داوطلب','She works as a volunteer.']
].map(w=>[w[0].trim(),w[1],w[2]]);
const commonWords=[
['tea','چای','Would you like a cup of tea?'],
['coffee','قهوه','I drink coffee in the morning.'],
['milk','شیر','The child drinks a glass of milk.'],
['bread','نان','We buy fresh bread every morning.'],
['rice','برنج','Rice is a common food in many countries.'],
['egg','تخم‌مرغ','She eats an egg for breakfast.'],
['cheese','پنیر','Would you like some cheese?'],
['sugar','شکر؛ قند','I take my tea without sugar.'],
['salt','نمک','Please add a little salt.'],
['apple','سیب','I eat an apple every day.'],
['banana','موز','The banana is yellow.'],
['orange','پرتقال؛ نارنجی','She drinks a glass of orange juice.'],
['water','آب','Please drink enough water.'],
['juice','آب‌میوه','Fresh orange juice is delicious.'],
['breakfast','صبحانه','We have breakfast at seven.'],
['lunch','ناهار','Lunch is ready.'],
['dinner','شام','We eat dinner together.'],
['food','غذا','This food smells wonderful.'],
['fruit','میوه','Fruit is part of a healthy diet.'],
['vegetable','سبزی؛ سبزیجات','Carrots are orange vegetables.'],
['hello','سلام','Hello! How are you today?'],
['goodbye','خداحافظ','Goodbye! See you tomorrow.'],
['please','لطفاً','Please open the window.'],
['thank','تشکر کردن','I want to thank my teacher.'],
['thanks','متشکرم','Thanks for your help.'],
['sorry','متأسف؛ ببخشید','I am sorry I am late.'],
['yes','بله','Yes, I understand.'],
['no','نه؛ خیر','No, thank you.'],
['house','خانه','Our house has a small garden.'],
['home','خانه؛ منزل','I go home after school.'],
['mother','مادر','My mother is reading a book.'],
['father','پدر','My father works at a school.'],
['brother','برادر','My brother likes football.'],
['sister','خواهر','My sister is kind.'],
['child','کودک؛ فرزند','The child is drawing a picture.'],
['children','کودکان','The children are playing outside.'],
['teacher','معلم','Our teacher explains the lesson.'],
['student','دانش‌آموز؛ دانشجو','Every student has a notebook.'],
['pencil','مداد','I write with a pencil.'],
['pen','خودکار؛ قلم','My pen is blue.'],
['notebook','دفتر','Write the new words in your notebook.'],
['book','کتاب','This book is interesting.'],
['school','مدرسه','My school is near my home.'],
['classroom','کلاس درس','The classroom is bright and clean.'],
['desk','میز تحریر','Put your book on the desk.'],
['chair','صندلی','Please sit on the chair.'],
['window','پنجره','Open the window, please.'],
['door','در','Close the door quietly.'],
['morning','صبح','I study English every morning.'],
['afternoon','بعدازظهر','We play in the afternoon.'],
['evening','عصر؛ غروب','I read a story in the evening.'],
['night','شب','The stars shine at night.'],
['today','امروز','Today is a beautiful day.'],
['tomorrow','فردا','See you tomorrow.'],
['yesterday','دیروز','Yesterday we visited our grandmother.'],
['beautiful','زیبا','The garden is beautiful.'],
['happy','خوشحال','The children are happy.'],
['small','کوچک','A small bird is in the tree.'],
['big','بزرگ','They live in a big house.'],
['large','بزرگ؛ وسیع','This is a large classroom.'],
['little','کوچک؛ اندک','I have a little time.'],
['good','خوب','You did a good job.'],
['bad','بد','It is a bad idea.'],
['better','بهتر','Practice makes your English better.'],
['best','بهترین','She is my best friend.'],
['fast','سریع','The rabbit runs fast.'],
['slow','آهسته؛ کند','Please speak slowly.'],
['quickly','به‌سرعت','He quickly finished his homework.'],
['walk','راه رفتن','We walk to school.'],
['run','دویدن','The boys run in the park.'],
['play','بازی کردن','The children play together.'],
['study','مطالعه کردن','I study English after school.'],
['work','کار کردن؛ کار','My parents work hard.'],
['eat','خوردن','We eat fruit every day.'],
['drink','نوشیدن','Drink a glass of water.'],
['sleep','خوابیدن','Children need enough sleep.'],
['read','خواندن','I read a story every night.'],
['write','نوشتن','Write your name here.'],
['listen','گوش دادن','Listen carefully to the teacher.'],
['speak','صحبت کردن','Please speak clearly.'],
['learn','یاد گرفتن','We learn new words every week.'],
['teach','آموزش دادن','Teachers help students learn.'],
['open','باز کردن؛ باز','Open your book to page ten.'],
['close','بستن؛ نزدیک','Close the door, please.'],
['start','شروع کردن','The lesson starts at nine.'],
['finish','تمام کردن','Finish your homework before dinner.'],
['help','کمک کردن؛ کمک','Can you help me, please?'],
['need','نیاز داشتن','Plants need water and sunlight.'],
['want','خواستن','I want to learn English.'],
['like','دوست داشتن؛ مانند','I like reading stories.'],
['love','عشق؛ دوست داشتن','We love our family.'],
['make','ساختن؛ درست کردن','Let us make a paper boat.'],
['makeup','آرایش','She does not wear makeup at school.'],
['go','رفتن','We go to school by bus.'],
['come','آمدن','Come here, please.'],
['get','گرفتن؛ رسیدن','I get up at seven.'],
['give','دادن','Please give me the book.'],
['take','گرفتن؛ بردن','Take your umbrella.'],
['buy','خریدن','We buy vegetables at the market.'],
['pay','پرداخت کردن','I pay for the book.'],
['money','پول','Save your money carefully.'],
['price','قیمت','What is the price of this bag?'],
['shop','مغازه؛ خرید کردن','The shop opens at eight.'],
['market','بازار','We go to the market on Friday.'],
['city','شهر','This city is very old.'],
['village','روستا','My grandparents live in a village.'],
['country','کشور؛ روستا','Iran is a beautiful country.'],
['street','خیابان','Our school is on this street.'],
['road','جاده؛ راه','Be careful when you cross the road.'],
['park','پارک','The children play in the park.'],
['garden','باغ؛ باغچه','There are flowers in the garden.'],
['tree','درخت','The tree is tall.'],
['flower','گل','This flower smells sweet.'],
['sun','خورشید','The sun gives us light.'],
['moon','ماه','The moon is bright tonight.'],
['star','ستاره','I can see a star.'],
['rain','باران','The rain is falling.'],
['snow','برف','Snow covers the mountains.'],
['weather','آب‌وهوا','The weather is warm today.'],
['hot','داغ؛ گرم','The tea is hot.'],
['cold','سرد','It is cold outside.'],
['warm','گرم؛ ولرم','The soup is warm.'],
['cool','خنک؛ عالی','The evening is cool.'],
['family','خانواده','My family is important to me.'],
['friend','دوست','My friend is kind.'],
['people','مردم؛ افراد','Many people like music.'],
['man','مرد','The man is reading a newspaper.'],
['woman','زن','The woman is a doctor.'],
['boy','پسر','The boy is riding a bicycle.'],
['girl','دختر','The girl has a red bag.'],
['baby','نوزاد','The baby is sleeping.'],
['dog','سگ','The dog is playing in the garden.'],
['cat','گربه','The cat is under the table.'],
['bird','پرنده','A bird is singing in the tree.'],
['fish','ماهی','The fish swims in the water.'],
['animal','حیوان','An elephant is a large animal.'],
['time','زمان؛ وقت','What time is it?'],
['hour','ساعت','The class lasts one hour.'],
['minute','دقیقه','Wait a minute, please.'],
['day','روز','Have a nice day.'],
['week','هفته','There are seven days in a week.'],
['month','ماه','January is the first month.'],
['year','سال','This year is special.'],
['one','یک','I have one brother.'],
['two','دو','Two plus two is four.'],
['three','سه','She has three pencils.'],
['first','اول','This is my first lesson.'],
['second','دوم؛ ثانیه','Wait a second.'],
['last','آخرین؛ گذشته','Last week was busy.'],
['new','جدید','I have a new notebook.'],
['old','قدیمی؛ پیر','This is an old house.'],
['young','جوان؛ کم‌سن','The young student is curious.'],
['same','یکسان؛ همان','We are in the same class.'],
['different','متفاوت','The two pictures are different.'],
['easy','آسان','This question is easy.'],
['difficult','دشوار','The last question is difficult.'],
['important','مهم','Sleep is important for learning.'],
['interesting','جالب','The story is interesting.'],
['right','درست؛ راست','Your answer is right.'],
['wrong','اشتباه','This answer is wrong.'],
['left','چپ؛ باقی‌مانده','Turn left at the next street.'],
['here','اینجا','Please come here.'],
['there','آنجا','Put the bag there.'],
['where','کجا','Where is my book?'],
['when','چه زمانی','When does the class start?'],
['why','چرا','Why are you happy?'],
['what','چه؛ چه چیزی','What is your name?'],
['who','چه کسی','Who is your teacher?'],
['how','چگونه؛ چطور','How are you today?'],
['because','زیرا؛ چون','I am happy because I passed the test.'],
['and','و','Tea and bread are on the table.'],
['but','اما','I like tea, but I do not like coffee.'],
['or','یا','Would you like tea or milk?'],
['with','با','I study with my friend.'],
['without','بدون','I drink tea without sugar.'],
['for','برای','This gift is for you.'],
['from','از','I am from Iran.'],
['about','درباره','Tell me about your school.'],
['before','قبل از','Wash your hands before lunch.'],
['after','بعد از','We play after school.'],
['between','بین','The ball is between the chairs.'],
['under','زیر','The cat is under the table.'],
['over','بالای؛ بیش از','The plane flies over the city.'],
['near','نزدیک','The park is near our house.'],
['always','همیشه','I always do my homework.'],
['usually','معمولاً','We usually eat breakfast at home.'],
['sometimes','گاهی','Sometimes I walk to school.'],
['never','هرگز','I never go to bed late.'],
['can','توانستن','I can speak English.'],
['could','می‌توانست؛ می‌شد','Could you help me?'],
['must','باید','You must wear a seat belt.'],
['should','بهتر است؛ باید','You should drink water.'],
['will','خواهد؛ خواهم','I will call you tomorrow.'],
['would','مایل بودن؛ می‌شد','Would you like some tea?'],
['is','است','The sky is blue.'],
['are','هستند؛ هستید','They are my friends.'],
['was','بود','It was a sunny day.'],
['were','بودند؛ بودید','We were at school.'],
['have','داشتن','I have a new book.'],
['has','دارد','She has a red bag.'],
['had','داشت','He had a bicycle.'],
['do','انجام دادن','Do your best.'],
['does','انجام می‌دهد','She does her homework.'],
['did','انجام داد','What did you do yesterday?'],
['tea time','وقت چای','Tea time is at five o’clock.']
];
const extras=[
['apple','سیب','I eat an apple every day.'],['book','کتاب','This book is interesting.'],['school','مدرسه','My school is near my home.'],['friend','دوست','My friend is kind.'],['family','خانواده','My family is important to me.'],['water','آب','Drink enough water.'],['beautiful','زیبا','The garden is beautiful.'],['different','متفاوت','We have different ideas.'],['difficult','دشوار','This question is difficult.'],['easy','آسان','The first exercise is easy.'],['learn','یاد گرفتن','We learn something new every day.'],['teach','آموزش دادن','Teachers help students learn.'],['read','خواندن','I read before bed.'],['write','نوشتن','Write your answer here.'],['speak','صحبت کردن','Please speak slowly.'],['listen','گوش دادن','Listen to the story.'],['travel','سفر کردن','They travel in summer.'],['healthy','سالم','Fruit is healthy.'],['happy','خوشحال','The children are happy.'],['important','مهم','Practice is important.']
];
const local=[...new Map([...words,...extras,...commonWords].map(w=>[w[0].toLowerCase(),w])).values()];
window.ABA_HYBRID_LOCAL_WORDS=local;
const favKey='abaHybridDictFavV1';
const readFav=()=>{try{return JSON.parse(localStorage.getItem(favKey)||'[]')}catch{return []}};
const saveFav=a=>{try{localStorage.setItem(favKey,JSON.stringify(a))}catch{}};
let seq=0;
function detailLocal(w){const box=document.getElementById('dictionaryResults');if(!box)return;const f=readFav();box.innerHTML='<article class="eng-dict-entry" style="display:block"><button class="english-chip" id="abaDictBack">← بازگشت به نتایج</button><h2 dir="ltr" style="margin:14px 0 4px">'+esc(w[0])+'</h2><p><b>معنی فارسی:</b> '+esc(w[1])+'</p><p dir="ltr">'+esc(w[2])+'</p><div class="btnrow"><button class="english-chip" id="abaDictSpeak">🔊 تلفظ آمریکایی</button><button class="english-chip" id="abaDictFav">'+(f.includes(w[0])?'★ نشان‌شده':'☆ افزودن به نشان‌شده‌ها')+'</button></div><p class="small">این مدخل از بانک آفلاین برنامه است و بدون اینترنت نیز در دسترس می‌ماند.</p></article>';document.getElementById('abaDictBack').onclick=()=>render(local.filter(x=>lastQuery?x.join(' ').toLowerCase().includes(lastQuery):true));document.getElementById('abaDictSpeak').onclick=()=>window.speakEnglish?.(w[0]);document.getElementById('abaDictFav').onclick=()=>{const a=readFav();saveFav(a.includes(w[0])?a.filter(x=>x!==w[0]):[...a,w[0]]);detailLocal(w)}}
let lastQuery='';
function render(rows,label){const box=document.getElementById('dictionaryResults');if(!box)return;const f=readFav();box.innerHTML=rows.slice(0,60).map(w=>'<button type="button" class="eng-dict-entry aba-dict-row" data-word="'+esc(w[0])+'" style="width:100%;text-align:right;color:inherit"><div class="eng-dict-main"><b dir="ltr">'+esc(w[0])+'</b><span>'+esc(w[1])+'</span><small dir="ltr">'+esc(w[2])+'</small></div><div class="eng-dict-actions"><span>'+(f.includes(w[0])?'★':'☆')+'</span></div></button>').join('')||'<p class="mutedbox">در بانک آفلاین این واژه پیدا نشد. اگر اینترنت وصل باشد، جست‌وجوی آنلاین نیز بررسی می‌شود.</p>';const c=document.getElementById('dictionaryCount');if(c)c.textContent=rows.length+' نتیجه · '+label}
async function search(q='',onlyFav=false){lastQuery=String(q||'').trim().toLowerCase();const my=++seq;const f=readFav();let rows=local.filter(w=>(!onlyFav||f.includes(w[0]))&&(!lastQuery||w.join(' ').toLowerCase().includes(lastQuery)));render(rows,'آفلاین');if(!lastQuery&&!onlyFav){const box=document.getElementById('dictionaryResults');if(box)box.insertAdjacentHTML('afterbegin','<div class="mutedbox">بانک داخلی واژگان پرکاربرد برای استفاده بدون اینترنت · جست‌وجوی آنلاین نیز در صورت اتصال به اینترنت به نتایج اضافه می‌شود.</div>');return}if(!lastQuery&&onlyFav)return;
try{const from=/[\u0600-\u06FF]/.test(lastQuery)?'fa':'en';const res=await fetch('https://openjam.amirj4m.com/v1/search?q='+encodeURIComponent(lastQuery)+'&from='+from+'&mode=contains&limit=30',{headers:{Accept:'application/json'}});if(!res.ok)throw new Error('online unavailable');const data=await res.json();if(my!==seq)return;const list=data.results||data.words||data.items||[];if(Array.isArray(list)){const mapped=list.map(x=>[x.english||x.word||x.term||'',(x.translations||[]).map(t=>t.meaning).filter(Boolean).join('، ')||'برای مشاهده معنی باز کن',x.definition_en||'']);const merged=[...rows,...mapped].filter((w,i,a)=>w[0]&&a.findIndex(z=>z[0].toLowerCase()===w[0].toLowerCase())===i);render(merged,'ترکیبی آنلاین و آفلاین')}}catch(e){if(my===seq){const c=document.getElementById('dictionaryCount');if(c)c.textContent=rows.length+' نتیجه · آفلاین'}}
}
document.addEventListener('click',e=>{const b=e.target.closest('.aba-dict-row');if(!b)return;const w=local.find(x=>x[0]===b.dataset.word);if(w)detailLocal(w);else{const box=document.getElementById('dictionaryResults');box.innerHTML='<p class="mutedbox">این نتیجه از جست‌وجوی آنلاین آمده است. برای دریافت جزئیات، اتصال اینترنت را بررسی و دوباره جست‌وجو کن.</p>'}});
window.searchEnglishDictionary=search;window.showFavoriteWords=()=>search('',true);
const dbName='AmoozeshBaAmirLibrary',storeName='files';
function openDB(){return new Promise((resolve,reject)=>{if(!('indexedDB'in window)){reject(new Error('IndexedDB unavailable'));return}const req=indexedDB.open(dbName,1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(storeName))req.result.createObjectStore(storeName,{keyPath:'id',autoIncrement:true})};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
async function putFile(file,kind){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction(storeName,'readwrite');tx.objectStore(storeName).add({name:file.name,type:file.type||kind,kind,blob:file,added:Date.now()});tx.oncomplete=()=>resolve(true);tx.onerror=()=>reject(tx.error)})}
async function listFiles(){const db=await openDB();return new Promise((resolve,reject)=>{const req=db.transaction(storeName).objectStore(storeName).getAll();req.onsuccess=()=>resolve(req.result||[]);req.onerror=()=>reject(req.error)})}
async function drawLibrary(){const root=document.getElementById('abaPersonalLibrary');if(!root)return;try{const files=await listFiles();root.innerHTML='<h4>فایل‌های ذخیره‌شده روی این دستگاه</h4>'+(files.length?files.map(f=>'<div class="eng-unit-card"><div><b>'+esc(f.name)+'</b><small>'+(f.kind==='pdf'?'کتاب یا جزوه PDF':'فایل صوتی')+'</small></div><button class="btn light" data-open-file="'+f.id+'">بازکردن</button></div>').join(''):'<p class="small">هنوز فایلی ذخیره نشده است.</p>')}catch(e){root.textContent='ذخیره‌سازی محلی در این مرورگر پشتیبانی نشد.'}}
async function openSaved(id){const files=await listFiles(),f=files.find(x=>x.id===Number(id));if(!f)return;const url=URL.createObjectURL(f.blob);if(f.kind==='pdf'){const v=document.getElementById('englishPdfViewer');if(v)v.innerHTML='<iframe title="نمایش PDF" src="'+url+'" style="width:100%;height:65vh;border:0;border-radius:12px"></iframe>'}else{const v=document.getElementById('englishPdfViewer');if(v)v.innerHTML='<audio controls src="'+url+'" style="width:100%"></audio>'}}
function mountLearning(){const view=document.getElementById('english');if(!view||document.getElementById('abaEnglishLearning'))return;const tabs=view.querySelector('.english-tabs');const audio=view.querySelector('#english-pane-audio');if(!tabs||!audio)return;const tab=document.createElement('button');tab.className='english-tab';tab.dataset.etab='learning';tab.textContent='📘 504 و داستان‌ها';tabs.append(tab);const pane=document.createElement('div');pane.className='english-pane';pane.id='english-pane-learning';pane.innerHTML=`
<div class="english-card"><div class="english-card-head"><div><span class="english-eyebrow">ACADEMIC VOCABULARY</span><h3>مسیر ۵۰۴ واژه</h3><p>دورهٔ واژگان مستقل و تألیفی؛ نه بازنشر متن کتاب تجاری 504</p></div><span class="english-icon">504</span></div>
<div class="mutedbox">این مسیر به‌صورت مرحله‌ای ساخته می‌شود. در این انتشار، واژگان پایهٔ نخست همراه معنی فارسی و مثال آمریکایی فعال است؛ تکمیل کل ۵۰۴ مدخل در گام‌های بعدی انجام می‌شود.</div>
<div class="eng-unit-card"><div><small>UNIT 01 · FOUNDATIONS</small><b>واژگان پایه و دانشگاهی</b><span>۱۲ واژهٔ آغازین از بانک آفلاین</span></div><button class="btn gold" id="aba504Start">شروع واژگان</button></div><div id="aba504Words"></div>
</div>
<div class="english-card"><div class="english-card-head"><div><span class="english-eyebrow">ORIGINAL GRADED READERS</span><h3>داستان‌های انگلیسی سطح‌بندی‌شده</h3><p>داستان‌های تألیفی همراه ترجمه، واژگان و تمرین</p></div><span class="english-icon">📖</span></div><div id="abaStories"></div></div>
<div class="english-card"><h3>کتابخانهٔ منابع ابتدایی</h3><p class="small">برای هر پایه، کتاب‌ها و کاربرگ‌ها را جداگانه انتخاب کن. پیوندها به منابع ناشر یا صفحات اصلی منابع می‌روند؛ فایل‌های دارای حق نشر بدون مجوز کپی نمی‌شوند.</p><div class="home-v3-grade-grid"><a class="home-v3-grade" href="https://www.roshd.ir/" target="_blank" rel="noopener">📚 منابع رسمی رشد<small>کتاب‌ها و محتوای درسی</small></a><a class="home-v3-grade" href="https://biamoz.com/doc/ابتدایی/اول/" target="_blank" rel="noopener">پایه اول<small>کاربرگ و نمونه سؤال</small></a><a class="home-v3-grade" href="https://biamoz.com/doc/ابتدایی/دوم/" target="_blank" rel="noopener">پایه دوم<small>کاربرگ و نمونه سؤال</small></a><a class="home-v3-grade" href="https://biamoz.com/doc/ابتدایی/سوم/" target="_blank" rel="noopener">پایه سوم<small>کاربرگ و نمونه سؤال</small></a><a class="home-v3-grade" href="https://biamoz.com/doc/ابتدایی/چهارم/" target="_blank" rel="noopener">پایه چهارم<small>کاربرگ و نمونه سؤال</small></a><a class="home-v3-grade" href="https://biamoz.com/doc/ابتدایی/پنجم/" target="_blank" rel="noopener">پایه پنجم<small>کاربرگ و نمونه سؤال</small></a><a class="home-v3-grade" href="https://biamoz.com/doc/ابتدایی/ششم/" target="_blank" rel="noopener">پایه ششم<small>کاربرگ و نمونه سؤال</small></a></div></div>`;
audio.before(pane);
tabs.addEventListener('click',e=>{const b=e.target.closest('.english-tab');if(!b)return;tabs.querySelectorAll('.english-tab').forEach(x=>x.classList.toggle('active',x===b));view.querySelectorAll('.english-pane').forEach(x=>x.classList.toggle('active',x.id==='english-pane-'+b.dataset.etab))});
tab.addEventListener('click',()=>{tabs.querySelectorAll('.english-tab').forEach(x=>x.classList.toggle('active',x===tab));view.querySelectorAll('.english-pane').forEach(x=>x.classList.toggle('active',x===pane))});
const storyData=[
{level:'A1 · مبتدی',title:'The Little Seed',text:'A little seed is under the soil. It feels dark and quiet. One day, warm rain falls. The seed opens and a small green plant comes out. The sun gives it light. Every day, the plant grows. Soon, it has two bright leaves. The little seed is happy because it becomes a beautiful flower.',fa:'دانهٔ کوچکی زیر خاک است. آنجا تاریک و آرام است. یک روز باران گرم می‌بارد. دانه باز می‌شود و گیاه سبزی بیرون می‌آید. خورشید به آن نور می‌دهد. گیاه هر روز رشد می‌کند. به‌زودی دو برگ روشن دارد. دانه خوشحال است، چون به گلی زیبا تبدیل می‌شود.',v:'seed = دانه · soil = خاک · warm = گرم · grow = رشد کردن · leaf = برگ · flower = گل',q:'What helps the plant grow?'},
{level:'A2 · مقدماتی',title:'A Helpful Neighbor',text:'Mina sees an old man carrying two heavy bags. He is walking slowly near the market. Mina asks, “Can I help you?” The man smiles and gives her one bag. They walk to his house together. He thanks Mina and tells her about his garden. Mina learns that a small act of kindness can make someone’s day better.',fa:'مینا پیرمردی را می‌بیند که دو کیسهٔ سنگین حمل می‌کند. او نزدیک بازار آهسته راه می‌رود. مینا می‌پرسد: «می‌توانم کمکتان کنم؟» مرد لبخند می‌زند و یکی از کیسه‌ها را به او می‌دهد. آن‌ها با هم تا خانه‌اش می‌روند. او از مینا تشکر می‌کند و درباره باغش برای او می‌گوید. مینا یاد می‌گیرد که یک مهربانی کوچک می‌تواند روز کسی را بهتر کند.',v:'neighbor = همسایه · heavy = سنگین · market = بازار · together = با هم · kindness = مهربانی · act = کار، عمل',q:'What does Mina learn?'},
{level:'B1 · متوسط',title:'The Power of a Small Plan',text:'Reza wanted to improve his English, but he often felt too busy. He decided to study for just fifteen minutes each morning. He kept a notebook, reviewed five new words, and read one short paragraph. At first, progress seemed slow. After several weeks, however, he could understand more stories and speak with greater confidence. He discovered that a realistic plan, repeated regularly, was more useful than a perfect plan he never followed.',fa:'رضا می‌خواست انگلیسی‌اش را بهتر کند، اما اغلب احساس می‌کرد خیلی گرفتار است. تصمیم گرفت هر صبح فقط پانزده دقیقه درس بخواند. دفترچه‌ای داشت، پنج واژهٔ جدید را مرور می‌کرد و یک بند کوتاه می‌خواند. در ابتدا پیشرفت آهسته به نظر می‌رسید. بااین‌حال، پس از چند هفته توانست داستان‌های بیشتری بفهمد و با اعتمادبه‌نفس بیشتری صحبت کند. او فهمید برنامه‌ای واقع‌بینانه که مرتب اجرا شود، از برنامه‌ای بی‌نقص که هرگز انجام نمی‌شود مفیدتر است.',v:'improve = بهتر کردن · decide = تصمیم گرفتن · review = مرور کردن · progress = پیشرفت · confidence = اعتمادبه‌نفس · realistic = واقع‌بینانه',q:'Why was the small plan more useful?'}
];
document.getElementById('aba504Start').onclick=()=>{const box=document.getElementById('aba504Words');box.innerHTML='<div class="eng-word-grid">'+local.slice(0,12).map(w=>'<div class="eng-word-card"><b dir="ltr">'+esc(w[0])+'</b><span>'+esc(w[1])+'</span><small dir="ltr">'+esc(w[2])+'</small><button class="english-chip" data-say="'+esc(w[0])+'">🔊 تلفظ</button></div>').join('')+'</div>';box.querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>window.speakEnglish?.(b.dataset.say))};
document.getElementById('abaStories').innerHTML=storyData.map((s,i)=>'<details class="aba-story" style="border:1px solid var(--line);border-radius:14px;padding:12px;margin:9px 0"><summary><b>'+esc(s.title)+'</b> <span class="small">· '+esc(s.level)+'</span></summary><p dir="ltr" style="line-height:2">'+esc(s.text)+'</p><button class="english-chip" data-story="'+i+'">🔊 شنیدن داستان</button><details><summary>ترجمه فارسی</summary><p>'+esc(s.fa)+'</p></details><p class="small">'+esc(s.v)+'</p><p><b>Question:</b> '+esc(s.q)+'</p><textarea rows="2" class="input" placeholder="Write your answer in English..."></textarea></details>').join('');
document.getElementById('abaStories').querySelectorAll('[data-story]').forEach(b=>b.onclick=()=>window.speakEnglish?.(storyData[Number(b.dataset.story)].text));
const lib=document.getElementById('english-pane-library');if(lib&&!document.getElementById('abaPersonalLibrary')){const root=document.createElement('div');root.id='abaPersonalLibrary';root.className='english-card';lib.append(root);drawLibrary()}
const pdf=document.getElementById('englishPdfInput'),aud=document.getElementById('englishAudioInput');
pdf?.addEventListener('change',async()=>{const file=pdf.files?.[0];if(!file)return;const st=document.getElementById('englishPdfStatus');try{await putFile(file,'pdf');if(st)st.textContent='فایل با موفقیت در کتابخانهٔ همین دستگاه ذخیره شد.';await drawLibrary();const v=document.getElementById('englishPdfViewer'),url=URL.createObjectURL(file);if(v)v.innerHTML='<iframe title="نمایش PDF" src="'+url+'" style="width:100%;height:65vh;border:0;border-radius:12px"></iframe>'}catch(e){if(st)st.textContent='ذخیره‌سازی انجام نشد؛ مرورگر اجازه ذخیره نداد.'}});
aud?.addEventListener('change',async()=>{const file=aud.files?.[0];if(!file)return;try{await putFile(file,'audio');await drawLibrary();const v=document.getElementById('englishPdfViewer'),url=URL.createObjectURL(file);if(v)v.innerHTML='<audio controls src="'+url+'" style="width:100%"></audio>'}catch(e){}});
lib?.addEventListener('click',e=>{const b=e.target.closest('[data-open-file]');if(b)openSaved(b.dataset.openFile)});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mountLearning,{once:true});else mountLearning();
const prior=window.showView;if(typeof prior==='function')window.showView=function(id){prior(id);if(id==='english'){mountLearning();search('')}};
})();